import React, { useState } from 'react';
import { Search, Send, Bell, User, X, CheckCircle2, MinusCircle, MessageSquare } from 'lucide-react';

const Chatting = () => {
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const allOnlineUsers = [
    { name: 'Ankit Prajapat', role: 'SBA' },
    { name: 'Harsh Bithare', role: 'SBA' },
    { name: 'Ritik Parajapati', role: 'SDA' },
    { name: 'Jayesh Soni', role: 'SBA' },
    { name: 'Khushbu Sikarwar', role: 'SBA' },
    { name: 'Himanshi Khatke', role: 'SBA' },
    { name: 'Shivani Mehra', role: 'SBA' },
  ];

  const allOfflineUsers = [
    { name: 'Bhagyashree', role: 'SBA' },
    { name: 'Prachi Rai', role: 'SDA' },
    { name: 'Vishal Dubey', role: 'TL' },
    { name: 'Amann sen', role: 'SBA' },
    { name: 'Komica gurav', role: 'TL' },
    { name: 'Ankit Saini', role: 'SBA' },
    { name: 'Khushboo Parmar', role: 'SBA' },
    { name: 'Sudarshan Shrivastav', role: 'SBA' },
    { name: 'Navy Sen', role: 'TL' },
  ];

  const onlineUsers = allOnlineUsers.filter(user => user.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const offlineUsers = allOfflineUsers.filter(user => user.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleSend = () => {
    if (!message.trim()) return;
    setMessage('');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="p-6 bg-gray-50 h-[calc(100vh-64px)] flex flex-col relative">
      
      {/* Toast Notification for Message Sent */}
      {showToast && (
        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-emerald-500 text-white px-6 py-2 rounded shadow-xl flex items-center gap-2 z-50 animate-bounce">
          <CheckCircle2 size={18} />
          <span className="font-medium">Notification sent successfully!</span>
        </div>
      )}

      {/* Main Container with Transparent Blue Tint & Solid Blue Outline */}
      <div className="bg-[#1f375b]/[0.03] backdrop-blur-md border-2 border-blue-400/60 shadow-xl rounded-xl flex flex-col flex-1 overflow-hidden">
        
        {/* Top Header Row */}
        <div className="px-6 py-4 border-b border-[#1f375b]/20 flex justify-between items-center bg-white/50">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[#1f375b]">
              <MessageSquare size={20} />
              <span className="font-bold text-lg tracking-wide uppercase">Chat</span>
            </div>
            <div className="flex items-center border border-[#1f375b]/30 rounded-full px-4 py-1.5 w-72 bg-white/80 focus-within:bg-white focus-within:border-[#1f375b] transition-all shadow-sm">
              <Search size={16} className="text-[#1f375b]/60 mr-2" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search User..." 
                className="bg-transparent border-none outline-none text-sm w-full text-gray-800 placeholder-gray-500"
              />
            </div>
          </div>
          <button 
            onClick={() => setShowBroadcastModal(true)}
            className="bg-[#1f375b] text-white px-8 py-2 text-sm font-semibold hover:bg-[#112440] transition-colors rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transform"
          >
            Broadcast
          </button>
        </div>

        {/* 3-Column Layout */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Online Column */}
          <div className="w-[25%] border-r border-[#1f375b]/20 flex flex-col bg-white/40">
            <div className="text-[#1f375b] px-6 py-4 font-bold text-sm border-b border-[#1f375b]/10 bg-white/40 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              Online ({onlineUsers.length})
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              {onlineUsers.length === 0 && <div className="text-sm text-gray-500 text-center mt-4">No users found</div>}
              {onlineUsers.map((user, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm cursor-pointer hover:bg-[#1f375b]/10 p-2 rounded-lg transition-colors border border-transparent hover:border-[#1f375b]/20 hover:shadow-sm">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                    <User size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800">{user.name}</span>
                    <span className="text-[11px] text-emerald-600 font-medium">{user.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Broadcast Middle Column */}
          <div className="w-[50%] flex flex-col bg-[#1f375b]/[0.02]">
            <div className="text-[#1f375b] px-6 py-4 font-bold text-sm border-b border-[#1f375b]/10 bg-white/30 flex items-center justify-center">
              Broadcast Message
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
              <div className="w-20 h-20 bg-[#1f375b]/10 rounded-full flex items-center justify-center text-[#1f375b] mb-4">
                <MessageSquare size={40} />
              </div>
              <h2 className="text-2xl text-[#1f375b] font-bold">Start a Broadcast</h2>
              <p className="text-[#1f375b]/70 max-w-md font-medium">Type your message below to broadcast it to all online and offline users in your network.</p>
            </div>
            
            <div className="p-4 bg-[#1f375b]/5 border-t border-[#1f375b]/20">
              {/* Darker transparent blue tint for the input box area */}
              <div className="flex items-center gap-3 bg-[#1f375b]/10 border-2 border-[#1f375b]/30 rounded-full px-5 py-2.5 shadow-sm focus-within:border-[#1f375b] focus-within:bg-white transition-all">
                <input 
                  type="text" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message.....(press Enter to send!!!)" 
                  className="flex-1 bg-transparent border-none outline-none text-sm text-[#1f375b] placeholder-[#1f375b]/60 font-medium"
                />
                <button 
                  onClick={handleSend}
                  className="w-9 h-9 rounded-full bg-[#1f375b] flex items-center justify-center text-white hover:bg-[#112440] hover:scale-105 transition-all shadow-md"
                >
                  <Send size={16} className="-ml-0.5 mt-0.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Offline Column */}
          <div className="w-[25%] border-l border-[#1f375b]/20 flex flex-col bg-white/40">
            <div className="text-[#1f375b]/70 px-6 py-4 font-bold text-sm border-b border-[#1f375b]/10 bg-white/40 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <MinusCircle size={14} className="text-red-400" />
                Offline ({offlineUsers.length})
              </div>
              <Bell size={16} className="text-[#1f375b]/50" />
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              {offlineUsers.length === 0 && <div className="text-sm text-gray-500 text-center mt-4">No users found</div>}
              {offlineUsers.map((user, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm cursor-pointer hover:bg-[#1f375b]/10 p-2 rounded-lg transition-colors border border-transparent hover:border-[#1f375b]/20 hover:shadow-sm">
                  <div className="w-8 h-8 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-400 shrink-0">
                    <User size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-600">{user.name}</span>
                    <span className="text-[11px] text-red-400 font-medium">{user.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Broadcast Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f375b]/60 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-xl w-full max-w-md border-2 border-[#1f375b] p-8 transform transition-all relative">
            <button 
              onClick={() => setShowBroadcastModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors"
            >
              <X size={20} />
            </button>
            <div className="w-12 h-12 bg-[#1f375b]/10 rounded-full flex items-center justify-center text-[#1f375b] mb-6">
              <MessageSquare size={24} />
            </div>
            <h2 className="text-2xl text-[#1f375b] font-bold mb-2">New Broadcast</h2>
            <p className="text-gray-500 text-sm mb-6">Send an announcement to all members of your organization.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#1f375b] mb-1">Message</label>
                <textarea 
                  rows={4}
                  className="w-full border-2 border-[#1f375b]/20 rounded-lg p-3 text-sm outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 resize-none text-[#1f375b]"
                  placeholder="Type your broadcast message here..."
                ></textarea>
              </div>
              <button 
                onClick={() => {
                  setShowBroadcastModal(false);
                  setShowToast(true);
                  setTimeout(() => setShowToast(false), 3000);
                }}
                className="w-full bg-[#1f375b] text-white py-3 rounded-lg font-bold hover:bg-[#112440] transition-colors shadow-lg hover:shadow-xl"
              >
                Send Broadcast
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Chatting;