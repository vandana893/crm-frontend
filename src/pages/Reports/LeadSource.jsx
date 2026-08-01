import React, { useState, useEffect } from 'react';
import CustomDropdown from '../../components/CustomDropdown';
import CustomDatePicker from '../../components/CustomDatePicker';
import api from '../../api';

const LeadSource = () => {
  const [showValidationPopup, setShowValidationPopup] = useState(false);
  const [filters, setFilters] = useState({
    uploadSource: '',
    uploadFromDate: '2026-07-21',
    uploadToDate: '2026-07-21',
    digitalSM: '',
    digitalFromDate: '2026-07-21',
    digitalToDate: '2026-07-21',
    allotSource: '',
    allotProfile: '',
    allotEmployee: '',
    allotLeads: ''
  });

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleAllotClick = () => {
    if (!filters.allotSource || !filters.allotProfile || !filters.allotEmployee || !filters.allotLeads) {
      setShowValidationPopup(true);
    } else {
      // Proceed with allot logic
    }
  };

  const [leadSourcesData, setLeadSourcesData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/api/reports/lead-source');
        if (res.data?.data) setLeadSourcesData(res.data.data);
        else if (Array.isArray(res.data)) setLeadSourcesData(res.data);
      } catch (err) {
        console.error('Failed to fetch lead source report', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-4 space-y-6">
      
      {/* 1. Lead Source Report */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        <div className="bg-[#1f375b] px-6 py-4">
          <h2 className="text-white font-semibold text-sm">Lead Source Report</h2>
        </div>
        <div className="overflow-x-auto p-4">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 font-semibold">Source</th>
                <th className="px-4 py-2 font-semibold text-center">Available</th>
                <th className="px-4 py-2 font-semibold text-center">Today Uploaded</th>
                <th className="px-4 py-2 font-semibold text-center">Month Uploaded</th>
                <th className="px-4 py-2 font-semibold text-center">Today Fetch</th>
                <th className="px-4 py-2 font-semibold text-center">Month Fetch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leadSourcesData.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2">{row.source}</td>
                  <td className="px-4 py-2 text-center">{row.available}</td>
                  <td className="px-4 py-2 text-center">{row.todayUp}</td>
                  <td className="px-4 py-2 text-center">{row.monthUp}</td>
                  <td className="px-4 py-2 text-center">{row.todayFetch}</td>
                  <td className="px-4 py-2 text-center">{row.monthFetch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Upload Report */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        <div className="bg-[#1f375b] px-6 py-4">
          <h2 className="text-white font-semibold text-sm">Upload Report</h2>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-8 items-center mb-8 justify-center">
            <div className="w-64">
              <CustomDropdown 
                label="Lead Source"
                options={['Select Source', 'Premium lead', 'HNI lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline']}
                value={filters.uploadSource}
                onChange={(v) => handleFilterChange('uploadSource', v)}
              />
            </div>
            <div className="w-48">
              <CustomDatePicker 
                value={filters.uploadFromDate}
                onChange={(v) => handleFilterChange('uploadFromDate', v)}
              />
            </div>
            <div className="w-48">
              <CustomDatePicker 
                value={filters.uploadToDate}
                onChange={(v) => handleFilterChange('uploadToDate', v)}
              />
            </div>
          </div>
          <table className="w-full text-center text-sm text-gray-700">
            <thead className="border-b border-gray-200 text-gray-500">
              <tr>
                <th className="px-4 py-2 font-medium">Employee</th>
                <th className="px-4 py-2 font-medium">Uploaded</th>
                <th className="px-4 py-2 font-medium">Clients</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan="3" className="py-6 text-orange-500 italic">---Please Select Lead Source---</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Digital Marketing Lead Report */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        <div className="bg-[#1f375b] px-6 py-4">
          <h2 className="text-white font-semibold text-sm">Digital Marketing Lead Report</h2>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-8 items-center mb-8 justify-center">
            <div className="w-64">
              <CustomDropdown 
                label="Select DM"
                options={['Admin', 'Bhagyashree', 'Prachi Rai', 'Jayesh Soni', 'Shivani Mehra', 'Himanshi Khatke', 'Ritik Parajapati', 'Harsh Bithare', 'Ankit Prajapat']}
                value={filters.digitalSM}
                onChange={(v) => handleFilterChange('digitalSM', v)}
              />
            </div>
            <div className="w-48">
              <CustomDatePicker 
                value={filters.digitalFromDate}
                onChange={(v) => handleFilterChange('digitalFromDate', v)}
              />
            </div>
            <div className="w-48">
              <CustomDatePicker 
                value={filters.digitalToDate}
                onChange={(v) => handleFilterChange('digitalToDate', v)}
              />
            </div>
          </div>
          
          <table className="w-full text-center text-sm text-gray-700 mb-4">
            <thead className="text-gray-500 font-medium">
              <tr>
                <th className="px-2 py-2 font-medium border-b border-gray-200">Source</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200">Uploaded</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200">Fetch</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200 text-green-500">Green</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200 text-yellow-500">Yellow</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200 text-red-500">Red</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200">White</th>
                <th className="px-2 py-2 font-medium border-b border-gray-200">Clients</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan="8" className="py-6 text-orange-500 italic">---Please Select Lead Source---</td>
              </tr>
            </tbody>
          </table>

          <table className="w-full text-center text-sm text-gray-700 mt-8">
            <thead className="text-gray-500 font-medium border-t border-gray-200">
              <tr>
                <th className="px-2 py-4 font-medium border-b border-gray-200">Employee</th>
                <th className="px-2 py-4 font-medium border-b border-gray-200">Fetch</th>
                <th className="px-2 py-4 font-medium border-b border-gray-200 text-green-500">Green</th>
                <th className="px-2 py-4 font-medium border-b border-gray-200 text-yellow-500">Yellow</th>
                <th className="px-2 py-4 font-medium border-b border-gray-200 text-red-500">Red</th>
                <th className="px-2 py-4 font-medium border-b border-gray-200">White</th>
                <th className="px-2 py-4 font-medium border-b border-gray-200">Clients</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan="7" className="py-2"></td>
              </tr>
            </tbody>
          </table>

        </div>
      </div>

      {/* 4. Allot Leads */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg overflow-hidden flex flex-col">
        <div className="bg-[#1f375b] px-6 py-4">
          <h2 className="text-white font-semibold text-sm">Allot Leads</h2>
        </div>
        <div className="p-12 flex flex-col items-center justify-center space-y-6">
          <div className="w-full max-w-xl space-y-4">
            <div className="flex items-center">
              <label className="w-48 text-sm text-gray-600 font-medium">Lead Source</label>
              <div className="flex-1">
                <CustomDropdown 
                  label="Lead Source"
                  options={['Select Source', 'Premium lead', 'HNI lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline']}
                  value={filters.allotSource}
                  onChange={(v) => handleFilterChange('allotSource', v)}
                />
              </div>
            </div>
            
            <div className="flex items-center">
              <label className="w-48 text-sm text-gray-600 font-medium">Profile</label>
              <div className="flex-1">
                <CustomDropdown 
                  options={['Select Profile', 'SBA', 'TL']}
                  value={filters.allotProfile}
                  onChange={(v) => handleFilterChange('allotProfile', v)}
                />
              </div>
            </div>
            
            <div className="flex items-center">
              <label className="w-48 text-sm text-gray-600 font-medium">Employee</label>
              <div className="flex-1">
                <CustomDropdown 
                  options={['Select Employee', 'Admin', 'Jayesh']}
                  value={filters.allotEmployee}
                  onChange={(v) => handleFilterChange('allotEmployee', v)}
                />
              </div>
            </div>

            <div className="flex items-center pt-2">
              <label className="w-48 text-sm text-gray-600 font-medium">Number Of Leads</label>
              <div className="flex-1">
                <input 
                  type="number" 
                  className="w-full border-b border-gray-300 py-1 px-2 text-sm outline-none focus:border-[#1f375b]"
                  value={filters.allotLeads}
                  onChange={(e) => handleFilterChange('allotLeads', e.target.value)}
                />
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleAllotClick}
            className="bg-[#1f375b] text-white font-bold px-12 py-2 rounded shadow hover:bg-[#112440] transition-colors mt-4"
          >
            Allot
          </button>
        </div>
      </div>

      {/* Validation Popup */}
      {showValidationPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded shadow-xl w-full max-w-sm overflow-hidden flex flex-col transform animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white px-6 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-[#1f375b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-800 text-lg font-medium">Please select an item in this list.</p>
            </div>
            <div className="px-6 py-4 flex justify-center bg-gray-50 border-t border-gray-100">
              <button 
                onClick={() => setShowValidationPopup(false)}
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

export default LeadSource;
