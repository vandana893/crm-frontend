import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Mail, MessageCircle, Grid, LogOut, Lock, User, ChevronDown, Image as ImageIcon } from "lucide-react";

const Navbar = () => {
  const [time, setTime] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showGalleryMenu, setShowGalleryMenu] = useState(false);

  const userStr = sessionStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { role: 'admin', username: 'Admin' };
  const displayUsername = user.username ? user.username.charAt(0).toUpperCase() + user.username.slice(1) : 'Admin';
  const isAdmin = user.role && user.role.toLowerCase() === 'admin';
  
  const navigate = useNavigate();
  
  const menuRef = useRef(null);
  const galleryRef = useRef(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (galleryRef.current && !galleryRef.current.contains(event.target)) {
        setShowGalleryMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-[#0f1115] flex items-center justify-between px-4 text-white relative">

      {/* Left Side: Empty or Logo could go here */}
      <div className="flex items-center gap-4">
        {/* Intentionally left blank as Profile moved to right */}
      </div>

      {/* Middle Search */}
      <div className="hidden md:flex items-center bg-[#1c1f26] rounded-md px-3 py-1.5 w-1/3 border border-gray-700 mx-4">
        <Search size={16} className="text-gray-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search for id, name, mobile..." 
          className="bg-transparent border-none outline-none text-sm text-gray-200 w-full placeholder-gray-500"
        />
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        
        {/* Welcome Pill - Sliding */}
        <div className="hidden lg:block bg-white text-black px-4 py-1 rounded-sm text-xs font-semibold mr-2 w-48 overflow-hidden">
          <marquee scrollamount="4" className="block w-full">
            Welcome to v8.4 !!!!!
          </marquee>
        </div>

        {/* Icons */}
        <div className="flex items-center gap-4 text-gray-300">
          <Link to="/internalmailing" className="relative cursor-pointer hover:text-white transition-colors block">
            <Mail size={20} />
            <span className="absolute -top-1.5 -right-2 bg-[#06b6d4] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">1</span>
          </Link>
          {isAdmin && (
            <a href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer" className="relative cursor-pointer hover:text-[#25D366] transition-colors block" title="WhatsApp Web">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </a>
          )}
          <button className="bg-[#1f375b] text-blue-300 px-3 py-1 text-xs font-bold border border-blue-800 rounded-sm hover:bg-blue-900 transition-colors">
            HRM
          </button>
          
          {/* Gallery Icon / Grid Menu */}
          <div className="relative" ref={galleryRef}>
            <Grid 
              size={20} 
              className="cursor-pointer hover:text-white transition-colors" 
              onClick={() => setShowGalleryMenu(!showGalleryMenu)}
            />
            {showGalleryMenu && (
              <div className="absolute right-0 top-8 w-40 bg-[#111111] border border-gray-800 rounded-md shadow-2xl py-2 z-50">
                <button className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors w-full text-left">
                  <ImageIcon size={16} className="text-gray-500" />
                  Gallery
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Time Display */}
        <div className="bg-[#1c1f26] px-4 py-1.5 rounded-sm border border-gray-700 ml-2 shadow-inner">
          <span className="text-sm font-normal text-gray-200">{time}</span>
        </div>

        {/* Admin Profile - Moved to extreme right */}
        <div className="relative ml-2" ref={menuRef}>
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 bg-[#1c1f26] border border-gray-700 px-3 py-1.5 rounded-sm hover:bg-gray-800 transition-colors"
          >
            <div className="w-6 h-6 bg-[#06b6d4] rounded-full flex items-center justify-center text-white">
              <User size={14} />
            </div>
            <span className="text-sm font-medium text-gray-200">{displayUsername}</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 top-12 w-48 bg-[#111111] border border-gray-800 rounded-md shadow-2xl py-2 z-50">
              <div className="flex flex-col">
                <Link to="/profile/change-user" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors w-full text-left">
                  <User size={16} className="text-gray-500" />
                  Change User
                </Link>
                <Link to="/profile/change-password" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors w-full text-left">
                  <Lock size={16} className="text-gray-500" />
                  Change Password
                </Link>
                <button 
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/login');
                  }}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors w-full text-left mt-1 border-t border-gray-800 pt-3"
                >
                  <LogOut size={16} className="text-gray-500" />
                  Punch & Logout
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;