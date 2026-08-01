import React, { useState } from 'react';
import { Calendar, Filter, RefreshCw } from 'lucide-react';

const DashboardFilters = ({ onFilterChange }) => {
  const [filters, setFilters] = useState({
    dateRange: 'thisMonth',
    employee: 'all',
    leadStatus: 'all',
    leadSource: 'all',
    branch: 'all',
  });

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onFilterChange(filters);
  };

  const handleReset = () => {
    const defaultFilters = {
      dateRange: 'thisMonth',
      employee: 'all',
      leadStatus: 'all',
      leadSource: 'all',
      branch: 'all',
    };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-center gap-4 mb-6">
      {/* Date Range */}
      <div className="flex flex-col gap-1 w-full sm:w-auto">
        <label className="text-xs font-semibold text-gray-500">Date Range</label>
        <div className="relative">
          <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select 
            value={filters.dateRange}
            onChange={(e) => handleChange('dateRange', e.target.value)}
            className="pl-9 pr-8 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm outline-none focus:border-blue-500 w-full appearance-none"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="thisWeek">This Week</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
          </select>
        </div>
      </div>

      {/* Employee */}
      <div className="flex flex-col gap-1 w-full sm:w-auto">
        <label className="text-xs font-semibold text-gray-500">Employee</label>
        <select 
          value={filters.employee}
          onChange={(e) => handleChange('employee', e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm outline-none focus:border-blue-500 w-full"
        >
          <option value="all">All Employees</option>
          <option value="emp1">John Doe</option>
          <option value="emp2">Jane Smith</option>
        </select>
      </div>

      {/* Lead Status */}
      <div className="flex flex-col gap-1 w-full sm:w-auto">
        <label className="text-xs font-semibold text-gray-500">Lead Status</label>
        <select 
          value={filters.leadStatus}
          onChange={(e) => handleChange('leadStatus', e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm outline-none focus:border-blue-500 w-full"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="lost">Lost</option>
        </select>
      </div>

      {/* Lead Source */}
      <div className="flex flex-col gap-1 w-full sm:w-auto">
        <label className="text-xs font-semibold text-gray-500">Lead Source</label>
        <select 
          value={filters.leadSource}
          onChange={(e) => handleChange('leadSource', e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm outline-none focus:border-blue-500 w-full"
        >
          <option value="all">All Sources</option>
          <option value="website">Website</option>
          <option value="referral">Referral</option>
          <option value="social">Social Media</option>
          <option value="cold_call">Cold Call</option>
        </select>
      </div>

      {/* Branch */}
      <div className="flex flex-col gap-1 w-full sm:w-auto">
        <label className="text-xs font-semibold text-gray-500">Branch</label>
        <select 
          value={filters.branch}
          onChange={(e) => handleChange('branch', e.target.value)}
          className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm outline-none focus:border-blue-500 w-full"
        >
          <option value="all">All Branches</option>
          <option value="hq">Headquarters</option>
          <option value="north">North Region</option>
          <option value="south">South Region</option>
        </select>
      </div>

      <div className="flex items-end gap-2 ml-auto mt-4 sm:mt-0">
        <button 
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition"
        >
          <RefreshCw size={16} />
          Reset
        </button>
        <button 
          onClick={handleApply}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition"
        >
          <Filter size={16} />
          Apply Filters
        </button>
      </div>
    </div>
  );
};

export default DashboardFilters;
