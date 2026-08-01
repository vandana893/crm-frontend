import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';

import api from '../../api';

// Fallback Profile Options (will be overwritten by API)
const FALLBACK_PROFILE_OPTIONS = [
  'Admin',
  'SBA',
  'ARM',
  'TL'
];

// Searchable Custom Select Component for Profile
const SearchableSelect = ({ value, onChange, placeholder = "Select Option", options = FALLBACK_PROFILE_OPTIONS }) => {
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
              placeholder="Search Profile..."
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

const DealerAllot = ({ onBack }) => {
  const [allotProfile, setAllotProfile] = useState('');
  const [allotEmployee, setAllotEmployee] = useState('');
  const [allotCount, setAllotCount] = useState('');

  const [unAllotProfile, setUnAllotProfile] = useState('');
  const [unAllotEmployee, setUnAllotEmployee] = useState('');
  const [unAllotCount, setUnAllotCount] = useState('');

  const [profiles, setProfiles] = useState([]);
  const [dealers, setDealers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, dealerRes] = await Promise.all([
          api.get('/api/configuration/profiles'),
          api.get('/api/configuration/brokers')
        ]);
        setProfiles(profRes.data?.data?.map(p => p.name) || []);
        
        // Map dealers (brokers) to a format for SearchableSelect
        const dealerList = dealerRes.data?.data || [];
        const dealerOptions = dealerList.map(d => ({ value: d._id || d.id, label: d.name }));
        setDealers(dealerOptions);
      } catch (err) {
        toast.error('Failed to load options');
      }
    };
    fetchData();
  }, []);

  const handleAllot = async (e) => {
    e.preventDefault();
    if (!allotProfile) {
      toast.error('Please select a Profile');
      return;
    }
    if (!allotCount) {
      toast.error('Please enter Number Of Leads');
      return;
    }
    const selectedDealer = dealers.find(d => d.label === allotEmployee);
    if (!selectedDealer) {
      toast.error('Please select an Employee');
      return;
    }

    try {
      const res = await api.post('/api/configuration/dealer-allot', {
        profile: allotProfile,
        dealerId: selectedDealer.value,
        count: Number(allotCount)
      });
      toast.success(`Successfully allotted ${res.data?.data?.modified || 0} leads to dealer!`);
      setAllotProfile('');
      setAllotEmployee('');
      setAllotCount('');
    } catch (err) {
      console.error(err);
      const errorMsg = err?.response?.data?.errors 
        ? err.response.data.errors.map(e => e.field + ': ' + e.message).join(', ')
        : err?.response?.data?.message || 'Failed to allot dealer';
      toast.error(errorMsg);
    }
  };

  const handleUnAllot = async (e) => {
    e.preventDefault();
    if (!unAllotProfile) {
      toast.error('Please select a Profile');
      return;
    }
    if (!unAllotCount) {
      toast.error('Please enter Number Of Leads');
      return;
    }
    const selectedDealer = dealers.find(d => d.label === unAllotEmployee);

    try {
      const res = await api.post('/api/configuration/dealer-allot', {
        profile: unAllotProfile,
        dealerId: selectedDealer ? selectedDealer.value : undefined,
        count: Number(unAllotCount),
        unAllot: true
      });
      toast.success(`Successfully un-allotted ${res.data?.data?.modified || 0} leads from dealer!`);
      setUnAllotProfile('');
      setUnAllotEmployee('');
      setUnAllotCount('');
    } catch (err) {
      const errorMsg = err?.response?.data?.errors 
        ? err.response.data.errors.map(e => e.field + ': ' + e.message).join(', ')
        : err?.response?.data?.message || 'Failed to un-allot dealer';
      toast.error(errorMsg);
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
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">ALLOT DEALER</h2>
          <button
            onClick={onBack}
            className="p-1 hover:bg-gray-200 rounded transition-colors focus:outline-none"
            title="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600 hover:text-[#1f375b]" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Allot Dealer Form */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm">
              <SectionHeader title="Allot Dealer" />
              <form onSubmit={handleAllot} className="p-8 space-y-8">
                <div className="grid grid-cols-1 gap-y-6 max-w-xl">
                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Profile</label>
                    <SearchableSelect
                      value={allotProfile}
                      onChange={setAllotProfile}
                      placeholder="Select Profile"
                      options={profiles.length > 0 ? profiles : FALLBACK_PROFILE_OPTIONS}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Employee</label>
                    <SearchableSelect
                      value={allotEmployee}
                      onChange={setAllotEmployee}
                      placeholder="Select Dealer"
                      options={dealers.map(d => d.label)}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Number Of Leads</label>
                    <input 
                      type="number" 
                      min="1" 
                      required 
                      value={allotCount}
                      onChange={e => setAllotCount(e.target.value)}
                      className="col-span-2 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent" 
                    />
                  </div>
                </div>

                <div className="flex justify-center pt-2 pb-2">
                  <button type="submit" className="bg-[#1f375b] text-white px-10 py-2.5 text-sm font-medium rounded hover:bg-[#162b47] transition-colors">Allot</button>
                </div>
              </form>
            </div>

            {/* Un-Allot Dealer Form */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm">
              <SectionHeader title="Un-Allot Dealer" />
              <form onSubmit={handleUnAllot} className="p-8 space-y-8">
                <div className="grid grid-cols-1 gap-y-6 max-w-xl">
                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Profile</label>
                    <SearchableSelect
                      value={unAllotProfile}
                      onChange={setUnAllotProfile}
                      placeholder="Select Profile"
                      options={profiles.length > 0 ? profiles : FALLBACK_PROFILE_OPTIONS}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Employee</label>
                    <SearchableSelect
                      value={unAllotEmployee}
                      onChange={setUnAllotEmployee}
                      placeholder="Select Dealer"
                      options={dealers.map(d => d.label)}
                    />
                  </div>

                  <div className="grid grid-cols-3 items-center gap-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide col-span-1">Number Of Leads</label>
                    <input 
                      type="number" 
                      min="1" 
                      required 
                      value={unAllotCount}
                      onChange={e => setUnAllotCount(e.target.value)}
                      className="col-span-2 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none py-1.5 text-sm text-gray-800 bg-transparent" 
                    />
                  </div>
                </div>

                <div className="flex justify-center pt-2 pb-2">
                  <button type="submit" className="bg-[#1f375b] text-white px-10 py-2.5 text-sm font-medium rounded hover:bg-[#162b47] transition-colors">Un-Allot</button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Column - Client Count */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm sticky top-6">
              <SectionHeader title="Client Count" />
              <div className="p-6">
                <ul className="space-y-3 text-sm text-gray-700">
                  <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Un-Alloted Clients =&gt; <span className="font-medium text-gray-900">0</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DealerAllot;



