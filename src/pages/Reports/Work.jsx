import React, { useState, useRef, useEffect } from 'react';
import { Search, Maximize2, Printer, Download, ChevronLeft, ChevronRight, X } from 'lucide-react';
import CustomDropdown from '../../components/CustomDropdown';
import CustomDatePicker from '../../components/CustomDatePicker';
import toast, { Toaster } from 'react-hot-toast';
import api from '../../api';

const Work = () => {
  const tableRef = useRef(null);
  const [search, setSearch] = useState('');
  const [rowsCount, setRowsCount] = useState(10);
  
  // Filters state
  const [filters, setFilters] = useState({
    leadSource: 'Lead Source',
    leadResponse: 'Lead Response',
    profile: 'Profile',
    employee: 'Employee',
    fromDate: '2026-07-21',
    toDate: '2026-07-21'
  });

  const [showExportModal, setShowExportModal] = useState(false);
  const [modalFilters, setModalFilters] = useState({ source: 'All Source' });

  const handleExport = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1500)),
      {
        loading: 'Exporting data...',
        success: 'Data exported successfully!',
        error: 'Failed to export data.',
      }
    ).then(() => {
      setShowExportModal(false);
    });
  };

  const exportCategories = [
    { label: 'Fresh Leads', count: 41 },
    { label: 'Call Back', count: 22 },
    { label: 'Intrested', count: 12 },
    { label: 'Busy', count: 3102 },
    { label: 'Not Reachable', count: 478 },
    { label: 'Switch Off', count: 26 },
    { label: 'Not Intrested', count: 18 },
    { label: 'Followup', count: 2 },
    { label: 'Ac. Activate Leads', count: 0 },
    { label: 'Fund In Leads', count: 0 },
    { label: 'Dispose Leads', count: 0 },
    { label: 'Delete Leads', count: 0 },
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleFullScreen = () => {
    if (tableRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        tableRef.current.requestFullscreen();
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/api/reports/work');
        if (res.data?.data) setData(res.data.data);
        else if (Array.isArray(res.data)) setData(res.data);
      } catch (err) {
        console.error('Failed to fetch work report', err);
      }
    };
    fetchData();
  }, []);

  const getEmployeeName = (row) => row.employee?.name || row.employee || '';
  const filteredData = data.filter(row => getEmployeeName(row).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-4 space-y-6 relative">
      <Toaster position="top-right" />
      
      {/* Top Section */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg">
        <div className="bg-white px-6 py-3 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-gray-600 font-semibold uppercase tracking-wider text-sm">SALES REPORT</h2>
          <button 
            onClick={() => setShowExportModal(true)}
            className="bg-[#1f375b] text-white px-6 py-1.5 text-sm font-medium hover:bg-[#112440] transition-colors shadow-sm rounded-sm"
          >
            Export
          </button>
        </div>
        
        <div className="p-6 bg-gray-50/50 flex flex-wrap gap-x-12 gap-y-6">
          <div className="w-48 flex flex-col gap-6">
            <CustomDropdown 
              label="Lead Source" 
              options={['Lead Source', 'Premium lead', 'HNI lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline']} 
              value={filters.leadSource} 
              onChange={(val) => handleFilterChange('leadSource', val)} 
            />
            <CustomDatePicker 
              value={filters.fromDate}
              onChange={(val) => handleFilterChange('fromDate', val)}
            />
          </div>
          
          <div className="w-48 flex flex-col gap-6">
            <CustomDropdown 
              label="Lead Response" 
              options={['call back', 'interested', 'busy', 'not responseable', 'Switch off', 'follow up', 'fund pending', 'fund added', 'trade done']} 
              value={filters.leadResponse} 
              onChange={(val) => handleFilterChange('leadResponse', val)} 
            />
            <CustomDatePicker 
              value={filters.toDate}
              onChange={(val) => handleFilterChange('toDate', val)}
            />
          </div>
          
          <div className="w-48">
            <CustomDropdown 
              label="Profile" 
              options={['SBA', 'ARM', 'TL']} 
              value={filters.profile} 
              onChange={(val) => handleFilterChange('profile', val)} 
            />
          </div>
          
          <div className="w-48">
            <CustomDropdown 
              label="Employee" 
              options={[]} 
              value={filters.employee} 
              onChange={(val) => handleFilterChange('employee', val)} 
            />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div ref={tableRef} className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2 border-b border-gray-300 pb-1 w-64 bg-white px-2">
            <Search size={16} className="text-gray-400" />
            <input 
              type="text" 
              placeholder="Search for records..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-gray-600"
            />
          </div>

          <div className="flex items-center gap-4 text-gray-600">
            <button onClick={handleFullScreen} className="hover:text-[#1f375b] transition-colors" title="Full Screen"><Maximize2 size={16} /></button>
            <button onClick={handlePrint} className="hover:text-[#1f375b] transition-colors" title="Print"><Printer size={16} /></button>
            <button onClick={() => setShowExportModal(true)} className="hover:text-[#1f375b] transition-colors" title="Download"><Download size={16} /></button>
            <div className="w-28 relative -top-0.5 ml-2 z-20">
              <CustomDropdown 
                label="10 Rows" 
                options={['10 Rows', '25 Rows', '50 Rows']} 
                value={rowsCount + ' Rows'} 
                onChange={(val) => setRowsCount(parseInt(val))} 
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="bg-[#1f375b] text-white">
              <tr>
                <th className="px-5 py-3 font-medium">S.No</th>
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium">Fetched</th>
                <th className="px-5 py-3 font-medium">Modified</th>
                <th className="px-5 py-3 font-medium">Green</th>
                <th className="px-5 py-3 font-medium">Yellow</th>
                <th className="px-5 py-3 font-medium">Red</th>
                <th className="px-5 py-3 font-medium">White</th>
                <th className="px-5 py-3 font-medium">Acc. Activate</th>
                <th className="px-5 py-3 font-medium">Fund In</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.slice(0, rowsCount).map((row, idx) => (
                <tr key={row._id || row.id || idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-2.5">{idx + 1}</td>
                  <td className="px-5 py-2.5">{getEmployeeName(row)}</td>
                  <td className="px-5 py-2.5">{row.fetched}</td>
                  <td className="px-5 py-2.5">{row.modified}</td>
                  <td className="px-5 py-2.5">{row.green}</td>
                  <td className="px-5 py-2.5">{row.yellow}</td>
                  <td className="px-5 py-2.5">{row.red}</td>
                  <td className="px-5 py-2.5">{row.white}</td>
                  <td className="px-5 py-2.5">{row.accActivate}</td>
                  <td className="px-5 py-2.5">{row.fundIn}</td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="10" className="px-5 py-8 text-center text-gray-500">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-gray-100 flex flex-col items-center justify-center gap-4 bg-white">
          <span className="text-sm text-gray-500">
            Showing 1 to {Math.min(filteredData.length, rowsCount)} of {filteredData.length} entries
          </span>
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors disabled:opacity-50" disabled>
              <ChevronLeft size={16} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-400 text-white font-medium shadow-sm">
              1
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors disabled:opacity-50" disabled>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f375b]/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-[#1f375b] px-6 py-4 flex justify-between items-center">
              <h2 className="text-white text-lg font-bold">Leads Of Admin</h2>
              <button 
                onClick={() => setShowExportModal(false)}
                className="text-white/70 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              
              {/* Filters */}
              <div className="flex flex-wrap gap-4 items-center mb-6">
                <div className="w-48">
                  <CustomDropdown 
                    options={['All Source', 'Premium lead', 'HNI lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline']}
                    value={modalFilters.source}
                    onChange={(val) => setModalFilters({ ...modalFilters, source: val })}
                  />
                </div>
                <div className="w-48">
                  <CustomDropdown 
                    options={['Create Date', 'Allot Date', 'Modify Date', 'Convert Date']}
                    value="Create Date"
                    onChange={() => {}}
                  />
                </div>
                <div className="w-40">
                  <CustomDatePicker 
                    value="2026-07-21"
                    onChange={() => {}}
                  />
                </div>
                <div className="w-40">
                  <CustomDatePicker 
                    value="2026-07-21"
                    onChange={() => {}}
                  />
                </div>
                <div className="flex-1 min-w-[150px]">
                  <input 
                    type="text" 
                    placeholder="Recycle" 
                    className="w-full border-b border-[#1f375b]/30 py-1.5 px-2 text-sm outline-none focus:border-[#1f375b] bg-transparent text-gray-700"
                  />
                </div>
              </div>

              {/* Checkbox List */}
              <div className="w-full space-y-0 border-t border-gray-200 pt-4">
                {exportCategories.map((lead, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0 hover:bg-gray-50 px-2 transition-colors">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 text-[#1f375b] rounded border-gray-300 focus:ring-[#1f375b]" />
                      <span className="text-sm text-gray-700">{lead.label}</span>
                    </label>
                    <span className="font-medium text-gray-800 text-sm mr-24">{lead.count}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between items-center py-3 px-2 font-bold text-gray-900 bg-gray-50 rounded mt-2 border border-gray-200">
                <span className="text-sm ml-7">Total</span>
                <span className="text-sm mr-24">3701</span>
              </div>
              
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
              <button 
                onClick={() => setShowExportModal(false)}
                className="bg-white border border-[#1f375b] text-[#1f375b] px-6 py-2 rounded text-sm font-semibold hover:bg-gray-50 transition-colors shadow-sm"
              >
                CLOSE
              </button>
              <button 
                onClick={handleExport}
                className="bg-[#1f375b] text-white px-8 py-2 rounded text-sm font-semibold hover:bg-[#112440] transition-colors shadow-sm"
              >
                EXPORT
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
};

export default Work;
