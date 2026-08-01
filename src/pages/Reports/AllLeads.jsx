import React, { useState } from 'react';
import CustomDropdown from '../../components/CustomDropdown';
import CustomDatePicker from '../../components/CustomDatePicker';

const AllLeads = () => {
  const [filters, setFilters] = useState({
    source: 'All Source',
    dateType: 'Create Date',
    from: '2026-07-21',
    to: '2026-07-21',
    recycle: '',
    team: 'Team'
  });

  const leadTypes = [
    { label: 'Fresh Leads', count: 1278 },
    { label: 'Call Back', count: 228 },
    { label: 'Intrested', count: 515 },
    { label: 'Busy', count: 56071 },
    { label: 'Not Reachable', count: 30430 },
    { label: 'Switch Off', count: 6227 },
    { label: 'Not Intrested', count: 33303 },
    { label: 'Followup', count: 201 },
    { label: 'Fund Pending', count: 0 },
    { label: 'Fund Added', count: 0 },
    { label: 'Trade Done', count: 0 },
    { label: 'Ac. Active', count: 0 },
    { label: 'Fund In', count: 0 },
    { label: 'Dispose', count: 582 },
    { label: 'Delete', count: 0 },
    { label: 'Unalloted', count: 45405 },
  ];

  const [showExecutePopup, setShowExecutePopup] = useState(false);

  const total = leadTypes.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="p-4 space-y-6">
      
      {/* Main Report Container */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-[#1f375b] px-6 py-4">
          <h2 className="text-white font-semibold text-sm">All Leads Report</h2>
        </div>
        
        {/* Filters */}
        <div className="p-6 border-b border-gray-200 bg-gray-50 flex flex-wrap gap-6 items-center">
          <div className="w-48">
            <CustomDropdown 
              options={['All Source', 'Premium lead', 'HNI lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline']}
              value={filters.source}
              onChange={(v) => setFilters({...filters, source: v})}
            />
          </div>
          <div className="w-48">
            <CustomDropdown 
              options={['Create Date', 'Allot Date', 'Modify Date', 'Convert Date', 'Ac. Activation Date', 'Funded Date']}
              value={filters.dateType}
              onChange={(v) => setFilters({...filters, dateType: v})}
            />
          </div>
          <div className="w-48">
            <CustomDatePicker 
              value={filters.from}
              onChange={(v) => setFilters({...filters, from: v})}
            />
          </div>
          <div className="w-48">
            <CustomDatePicker 
              value={filters.to}
              onChange={(v) => setFilters({...filters, to: v})}
            />
          </div>
          <div className="w-48">
            <input 
              type="text" 
              placeholder="Recycle" 
              className="w-full border-b border-gray-300 bg-transparent py-1.5 px-3 text-sm outline-none focus:border-[#1f375b]"
              value={filters.recycle}
              onChange={(e) => setFilters({...filters, recycle: e.target.value})}
            />
          </div>
          <div className="w-48">
            <CustomDropdown 
              options={['Team']}
              value={filters.team}
              onChange={(v) => setFilters({...filters, team: v})}
            />
          </div>
        </div>

        {/* Leads List */}
        <div className="p-8 px-12 bg-white text-sm text-gray-700">
          <div className="w-full max-w-2xl mx-auto space-y-0 border-b border-gray-200 pb-2 mb-2">
            {leadTypes.map((lead, idx) => (
              <div key={idx} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0 hover:bg-gray-50 px-2 transition-colors">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-[#1f375b] rounded border-gray-300 focus:ring-[#1f375b]" />
                  <span>{lead.label}</span>
                </label>
                <span className="font-medium text-gray-800">{lead.count}</span>
              </div>
            ))}
          </div>
          
          <div className="w-full max-w-2xl mx-auto flex justify-between items-center py-2 px-2 font-bold text-gray-900 bg-gray-50 rounded mt-2">
            <span>Total</span>
            <span>{total}</span>
          </div>
        </div>

      </div>

      {/* Operation Container */}
      <div className="bg-[#f5f5f5] border border-gray-300 shadow-sm rounded-sm overflow-hidden flex flex-col mb-8">
        <div className="bg-[#1f375b] px-6 py-3 border-b border-gray-300">
          <h2 className="text-white font-medium text-sm">Operation</h2>
        </div>
        
        <div className="p-8 pb-4 text-sm text-gray-700 flex flex-col gap-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between px-4 border-b border-gray-300 pb-6 gap-6">
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-[#1f375b] rounded-sm border-gray-400 focus:ring-0 focus:ring-offset-0" />
                <span className="text-gray-600">Delete Story</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-[#1f375b] rounded-sm border-gray-400 focus:ring-0 focus:ring-offset-0" />
                <span className="text-gray-600">Delete Comment</span>
              </label>
            </div>

            <div className="flex items-center gap-8 w-full max-w-xl">
              <span className="text-gray-600 whitespace-nowrap">Number Of Leads</span>
              <input 
                type="text" 
                className="w-full border-b border-gray-300 bg-transparent py-1 px-2 outline-none focus:border-[#1f375b] text-center"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between px-4 pb-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="operation" className="w-4 h-4 text-[#1f375b] border-gray-400 focus:ring-[#1f375b]" />
              <span className="text-gray-600">Transfer</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="operation" className="w-4 h-4 text-[#1f375b] border-gray-400 focus:ring-[#1f375b]" />
              <span className="text-gray-600">Dispose</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="operation" className="w-4 h-4 text-[#1f375b] border-gray-400 focus:ring-[#1f375b]" />
              <span className="text-gray-600">Delete</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="operation" className="w-4 h-4 text-[#1f375b] border-gray-400 focus:ring-[#1f375b]" />
              <span className="text-gray-600">Permanent Delete</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="operation" className="w-4 h-4 text-[#1f375b] border-gray-400 focus:ring-[#1f375b]" />
              <span className="text-gray-600">Unallot</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="operation" className="w-4 h-4 text-[#1f375b] border-gray-400 focus:ring-[#1f375b]" />
              <span className="text-gray-600">Export</span>
            </label>
          </div>

        </div>

        <div className="flex justify-center pb-8 pt-4">
          <button 
            onClick={() => setShowExecutePopup(true)}
            className="bg-[#1f375b] hover:bg-[#112440] text-white px-8 py-2 rounded-sm text-sm transition-colors shadow-sm"
          >
            Execute
          </button>
        </div>
      </div>

      {/* Execute Validation Popup */}
      {showExecutePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded shadow-xl w-full max-w-sm overflow-hidden flex flex-col transform animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white px-6 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-[#1f375b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-800 text-lg font-medium">Please select at least one.</p>
            </div>
            <div className="px-6 py-4 flex justify-center bg-gray-50 border-t border-gray-100">
              <button 
                onClick={() => setShowExecutePopup(false)}
                className="bg-[#1f375b] text-white px-8 py-1.5 rounded text-sm hover:bg-[#112440] transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AllLeads;
