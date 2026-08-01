import React, { useState, useRef, useEffect } from 'react';
import { Search, Check } from 'lucide-react';

const CustomDropdown = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  const filteredOptions = options.filter(opt => opt.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col relative" ref={dropdownRef}>
      <input 
        type="text" 
        placeholder={label}
        readOnly
        value={value}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full border-b border-gray-300 bg-transparent py-1 text-sm outline-none focus:border-[#1f375b] text-gray-900 font-semibold cursor-pointer" 
      />
      
      {isOpen && (
        <div className="absolute top-full left-0 w-64 bg-white shadow-lg z-50 mt-1 flex flex-col border border-gray-400">
          <div className="p-2 border-b border-gray-500 flex items-center bg-[#1f375b]">
            <Search size={14} className="text-white mr-2" />
            <input 
              type="text" 
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-white placeholder-gray-300"
              placeholder="Search..."
            />
          </div>
          
          <div className="max-h-56 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
            <div 
              className={`p-2 text-sm flex justify-between items-center cursor-pointer transition-colors ${value === label || !value ? 'bg-[#112440] text-white' : 'text-gray-800 hover:bg-gray-100'}`}
              onClick={() => handleSelect(label)}
            >
              <span>{label}</span>
              {(value === label || !value) && <Check size={16} className="text-white" />}
            </div>

            {filteredOptions.map(opt => (
              <div 
                key={opt}
                className={`p-2 text-sm flex justify-between items-center cursor-pointer transition-colors ${value === opt ? 'bg-[#112440] text-white' : 'text-gray-800 hover:bg-gray-100'}`}
                onClick={() => handleSelect(opt)}
              >
                <span>{opt}</span>
                {value === opt && <Check size={16} className="text-white" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
