import React, { useState } from 'react';
import { 
  Search, 
  Maximize2, 
  Printer, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  Filter, 
  UserPlus, 
  ArrowLeft,
  ChevronDown
} from 'lucide-react';

const Targets = () => {
  // Navigation & View States
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'add'
  
  // UI States for List View
  const [showFilter, setShowFilter] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showRowsDropdown, setShowRowsDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter Form States
  const [filters, setFilters] = useState({
    profile: '',
    employee: '',
    fromDate: '',
    toDate: '',
    team: ''
  });

  // Add Target Form States
  const [addTargetForm, setAddTargetForm] = useState({
    acTarget: '',
    fundedAcTarget: '',
    fundMarginTarget: '',
    brokerageTarget: '',
    profile: '',
    selectAll: false
  });

  const rowOptions = [10, 20, 50, 100, 500, 1000];

  const handleSaveTarget = (e) => {
    e.preventDefault();
    // Save logic here
    setCurrentView('list');
  };

  return (
    <div className="space-y-6 pb-12 w-full max-w-7xl mx-auto px-4 sm:px-6 font-sans">
      
      {/* Dynamic Header based on Current View */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-2 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-wide uppercase">
            {currentView === 'add' ? 'ADD TARGET' : 'TARGETS'}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {currentView === 'add' ? 'Set up new employee target parameters' : 'Manage and track employee monthly targets'}
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {currentView === 'list' ? (
            <>
              <button className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded shadow-sm transition-all">
                Monthly Target
              </button>
              <button className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold rounded shadow-sm transition-all">
                Fix Target
              </button>
              <button 
                onClick={() => setShowFilter(!showFilter)}
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold rounded shadow-sm transition-all flex items-center gap-1.5"
              >
                <Filter size={14} />
                Filter
              </button>
              
              {/* Circular Add Button matching screenshot 1 */}
              <button 
                onClick={() => setCurrentView('add')}
                title="Add Target"
                className="w-10 h-10 bg-[#1f3a60] hover:bg-[#142640] text-white rounded-full flex items-center justify-center shadow-md transition-transform active:scale-95"
              >
                <UserPlus size={18} />
              </button>
            </>
          ) : (
            /* Circular Back Button matching screenshot 1 */
            <button 
              onClick={() => setCurrentView('list')}
              title="Go Back"
              className="w-10 h-10 border border-gray-400 text-gray-700 hover:bg-gray-100 rounded-full flex items-center justify-center transition-all active:scale-95"
            >
              <ArrowLeft size={18} />
            </button>
          )}
        </div>
      </div>

      {/* VIEW 1: ADD TARGET FORM CARD (Screenshot 2 Matching) */}
      {currentView === 'add' ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          
          {/* Card Header Banner */}
          <div className="bg-[#1f3a60] text-white px-5 py-3">
            <h3 className="text-sm font-semibold tracking-wide">Add Target</h3>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSaveTarget} className="p-6 md:p-8 space-y-6 max-w-3xl">
            
            {/* Ac. Target */}
            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
              <label className="text-xs font-semibold text-gray-700">Ac. Target</label>
              <input 
                type="text" 
                value={addTargetForm.acTarget}
                onChange={(e) => setAddTargetForm({...addTargetForm, acTarget: e.target.value})}
                className="md:col-span-2 text-xs border-b border-gray-300 focus:border-blue-500 py-1.5 outline-none bg-transparent transition-colors"
              />
            </div>

            {/* Funded Ac. Target */}
            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
              <label className="text-xs font-semibold text-gray-700">Funded Ac. Target</label>
              <input 
                type="text" 
                value={addTargetForm.fundedAcTarget}
                onChange={(e) => setAddTargetForm({...addTargetForm, fundedAcTarget: e.target.value})}
                className="md:col-span-2 text-xs border-b border-gray-300 focus:border-blue-500 py-1.5 outline-none bg-transparent transition-colors"
              />
            </div>

            {/* Fund/Margin Target */}
            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
              <label className="text-xs font-semibold text-gray-700">Fund/Margin Target</label>
              <input 
                type="text" 
                value={addTargetForm.fundMarginTarget}
                onChange={(e) => setAddTargetForm({...addTargetForm, fundMarginTarget: e.target.value})}
                className="md:col-span-2 text-xs border-b border-gray-300 focus:border-blue-500 py-1.5 outline-none bg-transparent transition-colors"
              />
            </div>

            {/* Brokerage Target */}
            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
              <label className="text-xs font-semibold text-gray-700">Brokerage Target</label>
              <input 
                type="text" 
                value={addTargetForm.brokerageTarget}
                onChange={(e) => setAddTargetForm({...addTargetForm, brokerageTarget: e.target.value})}
                className="md:col-span-2 text-xs border-b border-gray-300 focus:border-blue-500 py-1.5 outline-none bg-transparent transition-colors"
              />
            </div>

            {/* Profile Dropdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
              <label className="text-xs font-semibold text-gray-700">Profile</label>
              <select 
                value={addTargetForm.profile}
                onChange={(e) => setAddTargetForm({...addTargetForm, profile: e.target.value})}
                className="md:col-span-2 text-xs border-b border-gray-300 focus:border-blue-500 py-1.5 outline-none bg-transparent transition-colors text-gray-600"
              >
                <option value="">Select Profile</option>
                <option value="Admin">Admin</option>
                <option value="SBA">SBA</option>
                <option value="ARM">ARM</option>
                <option value="TL">TL</option>
              </select>
            </div>

            {/* Select All Checkbox */}
            <div className="pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={addTargetForm.selectAll}
                  onChange={(e) => setAddTargetForm({...addTargetForm, selectAll: e.target.checked})}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <span>Select All</span>
              </label>
            </div>

            {/* Save Button */}
            <div className="pt-6 flex justify-center">
              <button 
                type="submit"
                className="px-8 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded shadow transition-all"
              >
                Save
              </button>
            </div>

          </form>
        </div>
      ) : (
        /* VIEW 2: TARGETS LIST TABLE */
        <>
          {/* Expandable Filter Panel */}
          {showFilter && (
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm transition-all duration-300">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Filter Options</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Profile</label>
                  <select 
                    value={filters.profile}
                    onChange={(e) => setFilters({...filters, profile: e.target.value})}
                    className="w-full text-xs border border-gray-300 rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">Select Profile</option>
                    <option value="Admin">Admin</option>
                    <option value="SBA">SBA</option>
                    <option value="ARM">ARM</option>
                    <option value="TL">TL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Employee</label>
                  <select 
                    value={filters.employee}
                    onChange={(e) => setFilters({...filters, employee: e.target.value})}
                    className="w-full text-xs border border-gray-300 rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">Select Employee</option>
                    <option value="John Doe">John Doe</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">From Date</label>
                  <input 
                    type="date" 
                    value={filters.fromDate}
                    onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                    className="w-full text-xs border border-gray-300 rounded px-3 py-2 outline-none text-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">To Date</label>
                  <input 
                    type="date" 
                    value={filters.toDate}
                    onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                    className="w-full text-xs border border-gray-300 rounded px-3 py-2 outline-none text-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Team</label>
                  <select 
                    value={filters.team}
                    onChange={(e) => setFilters({...filters, team: e.target.value})}
                    className="w-full text-xs border border-gray-300 rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">Select Team</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Table Container */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            
            {/* Header Band */}
            <div className="bg-[#1f3a60] text-white px-5 py-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <h3 className="text-sm font-semibold tracking-wide">Targets</h3>
              </div>
              
              <div className="flex items-center gap-3 text-gray-200">
                <button title="Fullscreen" className="hover:text-white transition-colors">
                  <Maximize2 size={16} />
                </button>
                <button title="Print" className="hover:text-white transition-colors">
                  <Printer size={16} />
                </button>
                <button title="Export Data" className="hover:text-white transition-colors">
                  <Download size={16} />
                </button>
              </div>
            </div>

            {/* Controls Row */}
            <div className="p-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/50 border-b border-gray-200">
              
              <div className="relative w-full sm:w-72">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search for records..." 
                  className="pl-9 pr-4 py-1.5 w-full text-xs bg-white border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none placeholder-gray-400 shadow-sm transition-all"
                />
              </div>

              <div className="relative">
                <button 
                  onClick={() => setShowRowsDropdown(!showRowsDropdown)}
                  className="flex items-center gap-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 px-3 py-1.5 rounded shadow-sm hover:bg-gray-50 transition-colors"
                >
                  <Menu size={14} className="text-gray-500" />
                  <span>{rowsPerPage} Rows</span>
                  <ChevronDown size={14} className="text-gray-400 ml-1" />
                </button>

                {showRowsDropdown && (
                  <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded shadow-lg py-1 z-20">
                    {rowOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setRowsPerPage(option);
                          setShowRowsDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-1.5 text-xs ${
                          rowsPerPage === option 
                            ? 'bg-blue-600 text-white font-semibold' 
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {option} Rows
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto min-h-[300px]">
              <table className="w-full text-left text-xs text-gray-700 border-collapse">
                <thead>
                  <tr className="bg-gray-100/70 border-b border-gray-200 font-semibold text-gray-600">
                    <th className="px-4 py-3">S.No.</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Salary</th>
                    <th className="px-4 py-3">From</th>
                    <th className="px-4 py-3">To</th>
                    <th className="px-4 py-3 text-center">Ac. Target</th>
                    <th className="px-4 py-3 text-center">Total Ac.</th>
                    <th className="px-4 py-3 text-center">Funded Target</th>
                    <th className="px-4 py-3 text-center">Funded Ac.</th>
                    <th className="px-4 py-3">Fund/Margin Target</th>
                    <th className="px-4 py-3">Brokerage Target</th>
                    <th className="px-4 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-gray-50/50 text-gray-500">
                    <td className="px-4 py-3 text-center" colSpan={5}>— No Data Available —</td>
                    <td className="px-4 py-3 text-center">0</td>
                    <td className="px-4 py-3 text-center">0</td>
                    <td className="px-4 py-3 text-center">0</td>
                    <td className="px-4 py-3 text-center">0</td>
                    <td className="px-4 py-3 text-center">—</td>
                    <td className="px-4 py-3 text-center">—</td>
                    <td className="px-4 py-3 text-right">—</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <p className="text-xs font-medium mb-3">Showing 0 to 0 of 0 entries</p>
                <div className="flex gap-2">
                  <button disabled className="p-2 rounded-full bg-gray-100 text-gray-300 cursor-not-allowed">
                    <ChevronLeft size={16} />
                  </button>
                  <button disabled className="p-2 rounded-full bg-gray-100 text-gray-300 cursor-not-allowed">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </>
      )}

      {/* Footer */}
      <div className="text-center pt-4 text-xs text-gray-400 border-t border-gray-100">
        <p>© 2026 Nexus CRM v8.4. All rights reserved.</p>
      </div>

    </div>
  );
};

export default Targets;