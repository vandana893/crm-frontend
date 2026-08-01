import React, { useState } from 'react';
import { User, CheckCircle2, Search } from 'lucide-react';

const ChangeUser = () => {
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="p-6 bg-gray-50 h-[calc(100vh-64px)] flex items-center justify-center relative">
      {showToast && (
        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-emerald-500 text-white px-6 py-2 rounded shadow-xl flex items-center gap-2 z-50 animate-bounce">
          <CheckCircle2 size={18} />
          <span className="font-medium">User changed successfully!</span>
        </div>
      )}

      <div className="bg-[#1f375b]/[0.03] backdrop-blur-md border-2 border-blue-400/60 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden">
        <div className="px-8 py-6 border-b border-[#1f375b]/20 bg-white/50 flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-[#1f375b]/10 rounded-full flex items-center justify-center text-[#1f375b] mb-4 shadow-inner">
            <User size={32} />
          </div>
          <h2 className="text-2xl font-bold text-[#1f375b] tracking-wide">Change User</h2>
          <p className="text-[#1f375b]/60 text-sm mt-1">Switch to a different account</p>
        </div>

        <div className="p-8 bg-white/40">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">Select User</label>
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all appearance-none cursor-pointer">
                  <option value="">Search and select user...</option>
                  <option value="1">Ankit Prajapat - SBA</option>
                  <option value="2">Vishal Dubey - TL</option>
                  <option value="3">Harsh Bithare - SBA</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">Admin Password</label>
              <input 
                type="password" 
                placeholder="Enter your admin password"
                className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 px-4 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all placeholder-[#1f375b]/40"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-[#1f375b] text-white py-3 rounded-lg font-bold text-sm hover:bg-[#112440] hover:scale-[1.02] transition-all shadow-md hover:shadow-lg mt-4"
            >
              Switch User
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangeUser;
