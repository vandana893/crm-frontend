import React, { useState, useEffect } from 'react';
import CustomDropdown from '../../components/CustomDropdown';
import CustomDatePicker from '../../components/CustomDatePicker';
import { X } from 'lucide-react';
import api from '../../api';

const EmployeeLeads = () => {
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [modalFilters, setModalFilters] = useState({
    source: 'All Source',
    dateType: 'Create Date',
    from: '2026-07-21',
    to: '2026-07-21',
    recycle: ''
  });

  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/api/reports/employee-leads');
        if (res.data?.data) setData(res.data.data);
        else if (Array.isArray(res.data)) setData(res.data);
      } catch (err) {
        console.error('Failed to fetch employee leads', err);
      }
    };
    fetchData();
  }, []);

  // Mock data for the modal's list
  const leadCategories = [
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

  return (
    <div className="p-4 relative">
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        
        <div className="bg-[#1f375b] px-6 py-4">
          <h2 className="text-white font-semibold text-sm">Employee Leads Report</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-semibold text-gray-600">S.No</th>
                <th className="px-6 py-3 font-semibold text-gray-600 text-center w-1/3">Name</th>
                <th className="px-6 py-3 font-semibold text-gray-600 text-center">Profile</th>
                <th className="px-6 py-3 font-semibold text-gray-600 text-center">Leads</th>
                <th className="px-6 py-3 font-semibold text-gray-600 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((row, idx) => (
                <tr key={row._id || row.id || idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-2.5 font-medium">{idx + 1}</td>
                  <td className="px-6 py-2.5 text-center text-[#1f375b] font-medium">{row.name}</td>
                  <td className="px-6 py-2.5 text-center">{row.profile}</td>
                  <td className="px-6 py-2.5 text-center">{row.leads}</td>
                  <td className="px-6 py-2.5 text-center">
                    <button 
                      onClick={() => setSelectedEmployee(row)}
                      className="border border-[#1f375b] bg-[#1f375b] text-white px-5 py-1 text-xs rounded hover:bg-[#112440] transition-colors shadow-sm"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leads View Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f375b]/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="bg-[#1f375b] px-6 py-4 flex justify-between items-center">
              <h2 className="text-white text-lg font-bold">Leads Of {selectedEmployee.name}</h2>
              <button 
                onClick={() => setSelectedEmployee(null)}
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
                    onChange={(v) => setModalFilters({...modalFilters, source: v})}
                  />
                </div>
                <div className="w-48">
                  <CustomDropdown 
                    options={['Create Date', 'Allot Date', 'Modify Date', 'Convert Date']}
                    value={modalFilters.dateType}
                    onChange={(v) => setModalFilters({...modalFilters, dateType: v})}
                  />
                </div>
                <div className="w-40">
                  <CustomDatePicker 
                    value={modalFilters.from}
                    onChange={(v) => setModalFilters({...modalFilters, from: v})}
                  />
                </div>
                <div className="w-40">
                  <CustomDatePicker 
                    value={modalFilters.to}
                    onChange={(v) => setModalFilters({...modalFilters, to: v})}
                  />
                </div>
                <div className="flex-1 min-w-[150px]">
                  <input 
                    type="text" 
                    placeholder="Recycle" 
                    className="w-full border-b border-[#1f375b]/30 py-1.5 px-2 text-sm outline-none focus:border-[#1f375b] bg-transparent text-gray-700"
                    value={modalFilters.recycle}
                    onChange={(e) => setModalFilters({...modalFilters, recycle: e.target.value})}
                  />
                </div>
              </div>

              {/* Checkbox List */}
              <div className="w-full space-y-0 border-t border-gray-200 pt-4">
                {leadCategories.map((lead, idx) => (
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
                <span className="text-sm mr-24">{selectedEmployee.leads}</span>
              </div>
              
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end bg-gray-50">
              <button 
                onClick={() => setSelectedEmployee(null)}
                className="bg-[#1f375b]/10 text-[#1f375b] px-6 py-2 rounded font-bold text-sm hover:bg-[#1f375b]/20 transition-colors shadow-sm"
              >
                CLOSE
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
};

export default EmployeeLeads;
