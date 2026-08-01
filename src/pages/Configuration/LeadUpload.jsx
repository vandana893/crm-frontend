import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';
import CustomDropdown from '../../components/CustomDropdown';
import api from '../../api';


// Options list for Lead Source
const SOURCE_OPTIONS = [
  'Premium Lead',
  'HNI Lead',
  'Web Lead',
  'Fresh Lead',
  'SEO',
  'Pipe Line'
];

// Searchable Custom Select Component
const SearchableSelect = ({ value, onChange, placeholder = "Select Source", options = SOURCE_OPTIONS }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);
  

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(search.toLowerCase())
  );

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Dropdown Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between border-b border-gray-300 py-1.5 text-sm text-gray-800 bg-transparent focus:outline-none focus:border-[#1f375b] text-left transition-colors"
      >
        <span className={value ? "text-gray-800 font-medium" : "text-gray-400"}>
          {value || placeholder}
        </span>
        <ChevronDown size={16} className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Search Box */}
          <div className="p-2 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full bg-transparent text-xs focus:outline-none text-gray-700"
              autoFocus
            />
          </div>

          {/* Options List */}
          <ul className="max-h-48 overflow-y-auto py-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <li
                  key={option}
                  onClick={() => {
                    onChange(option);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`px-3 py-2 text-xs cursor-pointer transition-colors hover:bg-slate-100 ${
                    value === option ? 'bg-[#1f375b] text-white hover:bg-[#1f375b]' : 'text-gray-700'
                  }`}
                >
                  {option}
                </li>
              ))
            ) : (
              <li className="px-3 py-2 text-xs text-gray-400 text-center">No options found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

const LeadUpload = ({ onBack }) => {
const [empPerfFilters, setEmpPerfFilters] = useState({
  employee: "",
});

const [employees, setEmployees] = useState([]);

useEffect(() => {
  const fetchEmployees = async () => {
    try {
      const res = await api.get('/api/configuration/employees');
      if (res.data?.success) {
        setEmployees(res.data.data || []);
      }
    } catch (error) {
      console.error(error);
    }
  };
  fetchEmployees();
}, []);

const handleEmpFilterChange = (field, value) => {
  setEmpPerfFilters((prev) => ({
    ...prev,
    [field]: value,
  }));
};
  const [csvSource, setCsvSource] = useState('');
  const [csvEmployee, setCsvEmployee] = useState('');
  const [csvFile, setCsvFile] = useState(null);
  const [csvCols, setCsvCols] = useState({ mobile: '', name: '', email: '', city: '', address: '', segment: '' });

  const [pasteSource, setPasteSource] = useState('');
  const [pasteEmployee, setPasteEmployee] = useState('');
  const [pasteNumbers, setPasteNumbers] = useState('');

  const [stringSource, setStringSource] = useState('');
  const [stringEmployee, setStringEmployee] = useState('');
  const [stringData, setStringData] = useState('');

  const handleCSVUpload = async (e) => {
    e.preventDefault();
    if (!csvSource || !csvEmployee || !csvFile) {
      toast.error('Please select source, employee and file');
      return;
    }
    const formData = new FormData();
    formData.append('source', csvSource);
    formData.append('employee', csvEmployee);
    formData.append('file', csvFile);
    
    // Build column mapping only for fields that have a value
    const mapping = {};
    Object.keys(csvCols).forEach(k => {
      if (csvCols[k] !== '') {
        mapping[k] = Number(csvCols[k]);
      }
    });
    formData.append('columnMapping', JSON.stringify(mapping));

    try {
      const res = await api.post('/api/lead-upload/csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data?.message || 'CSV uploaded successfully!');
      setCsvSource('');
      setCsvEmployee('');
      setCsvFile(null);
      setCsvCols({ mobile: '', name: '', email: '', city: '', address: '', segment: '' });
      // Clear file input visually
      if (e.target.elements.csvFileInput) e.target.elements.csvFileInput.value = '';
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload CSV');
    }
  };

  const handlePasteUpload = async (e, isString = false) => {
    e.preventDefault();
    const source = isString ? stringSource : pasteSource;
    const employee = isString ? stringEmployee : pasteEmployee;
    const numbers = isString ? stringData : pasteNumbers;

    if (!source || !employee || !numbers) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const res = await api.post('/api/lead-upload/paste', {
        source,
        employee,
        mobileNumbers: numbers
      });
      toast.success(res.data?.message || 'Pasted leads uploaded successfully!');
      if (isString) {
        setStringSource('');
        setStringEmployee('');
        setStringData('');
      } else {
        setPasteSource('');
        setPasteEmployee('');
        setPasteNumbers('');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload pasted leads');
    }
  };

  const SectionHeader = ({ title }) => (
    <div className="bg-[#1f375b] text-white px-4 py-2 font-medium text-sm rounded-t-sm">
      {title}
    </div>
  );

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">UPLOAD LEAD</h2>
          <button
            onClick={onBack}
            className="p-1 hover:bg-gray-200 rounded transition-colors focus:outline-none"
            title="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600 hover:text-[#1f375b]" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column - Upload Forms */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* CSV Upload */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm">
              <SectionHeader title="CSV File Upload" />
              <form onSubmit={handleCSVUpload} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Lead Source</label>
                    <SearchableSelect
                      value={csvSource}
                      onChange={setCsvSource}
                      placeholder="Select Source"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</label>
                   <div className="w-full">
                    <select 
                      className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent w-full"
                      value={csvEmployee}
                      onChange={(e) => setCsvEmployee(e.target.value)}
                    >
                      <option value="">Select Employee</option>
                      {employees.map(emp => (
                        <option key={emp._id || emp.id} value={emp._id || emp.id}>{emp.name}</option>
                      ))}
                    </select>
</div>
                  </div>
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">CSV File</label>
                    <input type="file" name="csvFileInput" onChange={e => setCsvFile(e.target.files[0])} required className="text-sm text-gray-600 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-medium file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200 cursor-pointer border-b border-gray-300 py-1.5 w-full" />
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-xs text-red-500 mb-4">* Note :- Column Count start with 0.</p>
                  <div className="space-y-3 max-w-md">
                    {[
                      { label: 'Mobile Column', key: 'mobile' },
                      { label: 'Name Column', key: 'name' },
                      { label: 'Email', key: 'email' },
                      { label: 'City Column', key: 'city' },
                      { label: 'Address Column', key: 'address' },
                      { label: 'Segment Column', key: 'segment' }
                    ].map(col => (
                      <div key={col.key} className="grid grid-cols-3 items-center gap-4">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">{col.label}</label>
                        <input 
                          type="number" 
                          min="0" 
                          value={csvCols[col.key]}
                          onChange={(e) => setCsvCols(prev => ({ ...prev, [col.key]: e.target.value }))}
                          className="col-span-2 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1 text-sm text-gray-800 bg-transparent" 
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <button type="submit" className="bg-[#1f375b] text-white px-8 py-2 text-sm font-medium rounded hover:bg-[#162b47] transition-colors">Upload</button>
                </div>
              </form>
            </div>

            {/* Paste & Upload */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm">
              <SectionHeader title="Paste & Upload" />
              <form onSubmit={(e) => handlePasteUpload(e, false)} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Lead Source</label>
                    <SearchableSelect
                      value={pasteSource}
                      onChange={setPasteSource}
                      placeholder="Select Source"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</label>
                    <select value={pasteEmployee} onChange={e => setPasteEmployee(e.target.value)} className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent w-full">
                      <option value="">Select Employee</option>
                      {employees.map(emp => (
                        <option key={emp._id || emp.id} value={emp._id || emp.id}>{emp.name}</option>
                      ))}
                    </select>
          
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <textarea value={pasteNumbers} onChange={e => setPasteNumbers(e.target.value)} rows={4} required placeholder="Paste Mobile Numbers here..." className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent resize-none w-full" />
                </div>
                <div className="flex justify-center pt-2">
                  <button type="submit" className="bg-[#1f375b] text-white px-8 py-2 text-sm font-medium rounded hover:bg-[#162b47] transition-colors">Upload</button>
                </div>
              </form>
            </div>

            {/* String Upload */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm">
              <SectionHeader title="String Upload" />
              <form onSubmit={(e) => handlePasteUpload(e, true)} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Lead Source</label>
                    <SearchableSelect
                      value={stringSource}
                      onChange={setStringSource}
                      placeholder="Select Source"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</label>
                    <select value={stringEmployee} onChange={e => setStringEmployee(e.target.value)} className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent w-full">
                      <option value="">Select Employee</option>
                      {employees.map(emp => (
                        <option key={emp._id || emp.id} value={emp._id || emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <textarea value={stringData} onChange={e => setStringData(e.target.value)} rows={4} required placeholder="Paste Anything here..." className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent resize-none w-full" />
                </div>
                <div className="flex justify-center pt-2">
                  <button type="submit" className="bg-[#1f375b] text-white px-8 py-2 text-sm font-medium rounded hover:bg-[#162b47] transition-colors">Upload</button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Column - Leads Count */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm sticky top-6">
              <SectionHeader title="Leads Count" />
              <div className="p-6">
                <ul className="space-y-3 text-sm text-gray-700">
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Premium Lead =&gt; <span className="font-medium text-gray-900">399</span></li>
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> HNI Lead =&gt; <span className="font-medium text-gray-900">0</span></li>
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Web Lead =&gt; <span className="font-medium text-gray-900">0</span></li>
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Fresh Lead =&gt; <span className="font-medium text-gray-900">45606</span></li>
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> SEO =&gt; <span className="font-medium text-gray-900">0</span></li>
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Pipe Line =&gt; <span className="font-medium text-gray-900">0</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LeadUpload;



