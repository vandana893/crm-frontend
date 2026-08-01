import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { 
  Home, 
  Users, 
  Settings, 
  PhoneCall, 
  Mail, 
  MessageSquare, 
  FileText, 
  ClipboardList, 
  ChevronDown,
  ChevronRight
} from "lucide-react";

import navData from "../../config/navConfig.json";

const IconMap = {
  Home,
  Users,
  Settings,
  PhoneCall,
  Mail,
  MessageSquare,
  FileText,
  ClipboardList
};

export default function Sidebar() {
  const [expandedMenus, setExpandedMenus] = useState({});
  const location = useLocation();

  const toggleMenu = (name) => {
    setExpandedMenus(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  const userStr = sessionStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { role: 'admin', username: 'Admin' };
  let rawRole = (user.role || 'admin').toLowerCase();
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const isEmployee = !isAdmin;
  const role = isEmployee ? 'employee' : 'admin';

  const currentUser = isEmployee 
    ? { name: user.username || 'Employee', role: 'Employee', initial: user.username ? user.username.charAt(0).toUpperCase() : 'E' } 
    : { name: user.username || 'Admin User', role: 'Administrator', initial: user.username ? user.username.charAt(0).toUpperCase() : 'A' };

  // Filter items based on role
  const navItems = navData.filter(item => item.roles.includes(role));

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
      
      {/* Brand & User Profile */}
      <div className="p-5 border-b border-gray-100 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#1f375b] text-white flex items-center justify-center font-bold text-xl">
            N
          </div>
          <h1 className="text-xl font-bold text-gray-800">
            Nexus <span className="text-gray-500 font-medium text-sm">CRM</span>
          </h1>
        </div>
        
        <div 
          className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-[#1f375b]/10 flex items-center justify-center text-[#1f375b] font-bold flex-shrink-0">
            {currentUser.initial}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-gray-800 truncate" title={currentUser.name}>{currentUser.name}</p>
            <p className="text-xs text-gray-500">{currentUser.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin scrollbar-thumb-gray-200">
        {navItems.map((item) => {
          const hasSubItems = !!item.subItems;
          const isExpanded = expandedMenus[item.name] || location.pathname.startsWith(item.path);
          const IconComponent = IconMap[item.icon];

          if (hasSubItems) {
            return (
              <div key={item.name}>
                <button
                  onClick={() => toggleMenu(item.name)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname.startsWith(item.path)
                      ? "bg-[#1f375b] text-white shadow-sm"
                      : "text-gray-600 hover:bg-[#1f375b]/10 hover:text-[#1f375b]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {IconComponent && <IconComponent size={18} />}
                    {item.name}
                  </div>
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                
                {isExpanded && (
                  <div className="mt-1 ml-4 space-y-1 border-l-2 border-[#1f375b]/10 pl-2">
                    {item.subItems.map((subItem) => (
                      <NavLink
                        key={subItem.name}
                        to={subItem.path}
                        className={({ isActive }) =>
                          `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-[#1f375b] text-white" 
                              : "text-gray-600 hover:bg-[#1f375b]/5 hover:text-[#1f375b]"
                          }`
                        }
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                        {subItem.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#1f375b] text-white shadow-sm"
                    : "text-gray-600 hover:bg-[#1f375b]/10 hover:text-[#1f375b]"
                }`
              }
            >
              {IconComponent && <IconComponent size={18} />}
              {item.name}
            </NavLink>
          );
        })}
      </div>

      {/* Footer minimal info */}
      <div className="p-4 border-t border-gray-100">
        <p className="text-xs text-center text-gray-400">© 2026 Nexus CRM v8.4</p>
      </div>

    </div>
  );
}