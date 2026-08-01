import React, { useState } from 'react';
import { Lock, CheckCircle2, Eye, EyeOff } from 'lucide-react';

const ChangePassword = () => {
  const [showToast, setShowToast] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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
          <span className="font-medium">Password updated successfully!</span>
        </div>
      )}

      <div className="bg-[#1f375b]/[0.03] backdrop-blur-md border-2 border-blue-400/60 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden">
        <div className="px-8 py-6 border-b border-[#1f375b]/20 bg-white/50 flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-[#1f375b]/10 rounded-full flex items-center justify-center text-[#1f375b] mb-4 shadow-inner">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold text-[#1f375b] tracking-wide">Change Password</h2>
          <p className="text-[#1f375b]/60 text-sm mt-1">Ensure your account is secure</p>
        </div>

        <div className="p-8 bg-white/40">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">Current Password</label>
              <div className="relative">
                <input 
                  type={showCurrent ? "text" : "password"} 
                  placeholder="Enter current password"
                  className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 px-4 pr-10 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all placeholder-[#1f375b]/40"
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#1f375b]">
                  {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">New Password</label>
              <div className="relative">
                <input 
                  type={showNew ? "text" : "password"} 
                  placeholder="Enter new password"
                  className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 px-4 pr-10 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all placeholder-[#1f375b]/40"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#1f375b]">
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">Confirm New Password</label>
              <div className="relative">
                <input 
                  type={showConfirm ? "text" : "password"} 
                  placeholder="Confirm new password"
                  className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 px-4 pr-10 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all placeholder-[#1f375b]/40"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#1f375b]">
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-[#1f375b] text-white py-3 rounded-lg font-bold text-sm hover:bg-[#112440] hover:scale-[1.02] transition-all shadow-md hover:shadow-lg mt-6"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
