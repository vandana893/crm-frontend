import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import api from '../../api';

const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

const CompanyDetails = ({ onBack }) => {
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);
  const stateDropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (stateDropdownRef.current && !stateDropdownRef.current.contains(event.target)) {
        setIsStateDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const [formData, setFormData] = useState({
    name: '',
    website: '',
    state: '',
    city: '',
    address: '',
    policy: ''
  });

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await api.get('/api/configuration/company');
        if (res.data) {
          const data = res.data?.data || {};
          let parsedAddress = {};
          try {
            if (data.address && data.address.startsWith('{')) {
              parsedAddress = JSON.parse(data.address);
            }
          } catch(e) {}
          setFormData({
            ...data,
            address: parsedAddress.address || data.address || '',
            city: parsedAddress.city || data.city || '',
            state: parsedAddress.state || data.state || '',
            policy: parsedAddress.policy || data.policy || ''
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchCompany();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      payload.address = JSON.stringify({
        address: formData.address,
        city: formData.city,
        state: formData.state,
        policy: formData.policy
      });
      await api.put('/api/configuration/company', payload);
      toast.success('Company details saved successfully!');
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to save company details');
    }
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <form onSubmit={handleSave} className="space-y-6 max-w-5xl mx-auto">
        
        {/* Header with back button aligned with the form */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">COMPANY</h2>
          <button 
            type="button"
            onClick={onBack}
            className="p-1 hover:bg-gray-200 rounded transition-colors focus:outline-none"
            title="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600 hover:text-[#1f375b]" />
          </button>
        </div>

        {/* Details Section */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full">
          <div className="bg-[#1f375b] text-white px-4 py-2 font-medium text-sm">
            Details
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-600 min-w-[80px]">Name</label>
              <input type="text" name="name" value={formData.name || ''} onChange={handleChange} required className="w-full border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1 text-gray-800 bg-transparent transition-colors" />
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-600 min-w-[80px]">Website</label>
              <input type="url" name="website" value={formData.website || ''} onChange={handleChange} required className="w-full border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1 text-gray-800 bg-transparent transition-colors" />
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-600 min-w-[80px]">State</label>
              <div className="relative w-full border-b border-gray-300 py-1" ref={stateDropdownRef}>
                <div 
                  onClick={() => setIsStateDropdownOpen(!isStateDropdownOpen)}
                  className="w-full focus:outline-none text-gray-800 bg-transparent text-sm cursor-pointer min-h-[24px] flex items-center"
                >
                  {formData.state || 'Select'}
                </div>
                <div className="absolute inset-y-0 right-0 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
                {isStateDropdownOpen && (
                  <div className="absolute top-full left-0 w-full bg-white border border-gray-200 shadow-lg z-50 max-h-60 overflow-y-auto mt-1 rounded-sm">
                    <div 
                      onClick={() => {
                        setFormData({ ...formData, state: '' });
                        setIsStateDropdownOpen(false);
                      }}
                      className="px-3 py-2 text-sm text-gray-800 hover:bg-gray-100 cursor-pointer"
                    >
                      Select
                    </div>
                    {INDIAN_STATES.map(state => (
                      <div 
                        key={state}
                        onClick={() => {
                          setFormData({ ...formData, state: state });
                          setIsStateDropdownOpen(false);
                        }}
                        className={`px-3 py-2 text-sm cursor-pointer ${formData.state === state ? 'bg-[#1f375b] text-white' : 'text-gray-800 hover:bg-gray-100'}`}
                      >
                        {state}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-600 min-w-[80px]">City</label>
              <input type="text" name="city" value={formData.city || ''} onChange={handleChange} required className="w-full border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1 text-gray-800 bg-transparent transition-colors" />
            </div>
            <div className="md:col-span-2 flex items-start gap-4 mt-2">
              <label className="text-sm font-medium text-gray-600 min-w-[80px] mt-1">Address</label>
              <input type="text" name="address" value={formData.address || ''} onChange={handleChange} required placeholder="Start typing here..." className="w-full border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1 text-gray-800 bg-transparent text-center transition-colors placeholder:text-gray-400 text-sm" />
            </div>
          </div>
        </div>

        {/* Policy Section */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full">
          <div className="bg-[#1f375b] text-white px-4 py-2 font-medium text-sm">
            Policy
          </div>
          <div className="p-8">
            <textarea 
              name="policy"
              value={formData.policy || ''}
              onChange={handleChange}
              rows={8} 
              required
              className="w-full rounded text-sm text-gray-700 focus:outline-none bg-transparent leading-relaxed resize-none border-b border-gray-200 focus:border-[#1f375b] pb-2 transition-colors"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center mt-8">
          <button 
            type="submit"
            className="bg-[#28a745] hover:bg-[#218838] text-white px-8 py-2 text-sm font-medium rounded shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyDetails;



