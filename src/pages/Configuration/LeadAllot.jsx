import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';

import api from '../../api';

// Fallback Options (will be overwritten by API)
const FALLBACK_SOURCE_OPTIONS = [
  'Premium Lead',
  'HNI Lead',
  'Web Lead',
  'Fresh Lead',
  'SEO',
  'Pipe Line'
];

// Searchable Custom Select Component for Lead Source
const SearchableSelect = ({ value, onChange, placeholder = "Select Option", options = FALLBACK_SOURCE_OPTIONS }) => {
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
    <div className="relative w-full col-span-2" ref={dropdownRef}>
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

const LeadAllot = ({ onBack }) => {
  const [leadSource, setLeadSource] = useState('');
  const [profile, setProfile] = useState('');
  const [employee, setEmployee] = useState('');
  const [count, setCount] = useState('');

  const [sources, setSources] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rawEmployees, setRawEmployees] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [srcRes, profRes, empRes] = await Promise.all([
          api.get('/api/configuration/lead-sources'),
          api.get('/api/configuration/profiles'),
          api.get('/api/configuration/employees')
        ]);
        setSources(srcRes.data?.data?.map(s => s.name) || []);
        setProfiles(profRes.data?.data?.map(p => p.name) || []);
        // Store raw employee list to check profiles later
        const empList = empRes.data?.data || [];
        setRawEmployees(empList);
        
        // Map employees to a format for SearchableSelect
        const empOptions = empList.map(e => ({ value: e._id || e.id, label: e.name }));
        setEmployees(empOptions);
      } catch (err) {
        toast.error('Failed to load options');
      }
    };
    fetchData();
  }, []);

  const handleAllot = async (e) => {
    e.preventDefault();
    if (!leadSource) {
      toast.error('Please select a Lead Source');
      return;
    }
    if (!count) {
      toast.error('Please enter Number Of Leads');
      return;
    }
    
    // Find the employee ID based on selected label
    const selectedEmp = employees.find(e => e.label === employee);
    if (!selectedEmp) {
      toast.error('Please select an Employee');
      return;
    }

    try {
      toast.loading('Fetching available leads...', { id: 'allot-toast' });
      
      // Find all employees that belong to the selected profile
      const profileEmployeeIds = rawEmployees
        .filter(e => e.profile === profile)
        .map(e => e._id || e.id);

      let availableLeads = [];
      let page = 1;
      const targetCount = Number(count);

      // Fetch leads in pages of 100 until we have enough
      while (availableLeads.length < targetCount) {
        const leadsRes = await api.get(`/api/leads?source=${leadSource}&limit=100&page=${page}`);
        const fetchedLeads = leadsRes.data?.data || [];
        
        if (fetchedLeads.length === 0) {
          break; // No more leads left in the database for this source
        }

        // Filter leads that are currently owned by someone in the selected Profile
        // and NOT already owned by the selected Employee
        const filtered = fetchedLeads.filter(l => {
          const ownerId = l.owner?._id || l.owner;
          return profileEmployeeIds.includes(ownerId) && ownerId !== selectedEmp.value;
        });

        availableLeads = [...availableLeads, ...filtered];
        page++;
        
        // Safety break to prevent infinite loops/freezes
        if (page > 50) break;
      }
      
      if (availableLeads.length < targetCount) {
        toast.error(`Only ${availableLeads.length} leads available from Profile '${profile}' for this source.`, { id: 'allot-toast' });
        return;
      }

      // Slice the exact count needed and get their IDs
      const leadIds = availableLeads.slice(0, targetCount).map(l => l._id || l.id);

      toast.loading(`Allotting ${leadIds.length} leads...`, { id: 'allot-toast' });
      // Post to the existing backend API which expects leadIds array
      const res = await api.post('/api/configuration/lead-allot', {
        employeeId: selectedEmp.value,
        leadIds
      });
      
      toast.success(res.data?.message || `Successfully allotted ${leadIds.length} leads!`, { id: 'allot-toast' });
      setLeadSource('');
      setProfile('');
      setEmployee('');
      setCount('');
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to allot leads', { id: 'allot-toast' });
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
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">ALLOT LEAD</h2>
          <button
            onClick={onBack}
            className="p-1 hover:bg-gray-200 rounded transition-colors focus:outline-none"
            title="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600 hover:text-[#1f375b]" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column - Allot Form */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm">
              <SectionHeader title="Allot Leads" />
              <form onSubmit={handleAllot} className="p-10 space-y-8">
                
                <div className="grid grid-cols-1 gap-y-6 max-w-xl">
                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Lead Source</label>
                    <SearchableSelect
                      value={leadSource}
                      onChange={setLeadSource}
                      placeholder="Select Source"
                      options={sources.length > 0 ? sources : FALLBACK_SOURCE_OPTIONS}
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Profile</label>
                    <SearchableSelect
                      value={profile}
                      onChange={setProfile}
                      placeholder="Select Profile"
                      options={profiles}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Employee</label>
                    <SearchableSelect
                      value={employee}
                      onChange={setEmployee}
                      placeholder="Select Employee"
                      options={employees.map(e => e.label)}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Number Of Leads</label>
                    <input 
                      type="number" 
                      min="1" 
                      required 
                      value={count}
                      onChange={(e) => setCount(e.target.value)}
                      placeholder="Enter Number"
                      className="col-span-2 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent" 
                    />
                  </div>
                </div>

                <div className="flex justify-center pt-8 pb-4">
                  <button type="submit" className="bg-[#1f375b] text-white px-10 py-2.5 text-sm font-medium rounded hover:bg-[#162b47] transition-colors">Allot</button>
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

export default LeadAllot;



