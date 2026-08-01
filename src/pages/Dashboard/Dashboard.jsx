import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Target, 
  Activity, 
  AlertCircle, 
  Layers, 
  PiggyBank, 
  Briefcase, 
  TrendingUp,
  PhoneCall,
  Search,
  Maximize2,
  Printer,
  Download
} from 'lucide-react';
import CustomDropdown from '../../components/CustomDropdown';
import api from '../../api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('hot');
  const [notices, setNotices] = useState([]);

  const userStr = sessionStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { role: 'admin' };
  let rawRole = (user.role || 'admin').toLowerCase();
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const isEmployee = !isAdmin;

  const [showHotLeadModal, setShowHotLeadModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);

  const tabs = [
    { id: 'hot', label: 'Hot Lead' },
    { id: 'upload', label: 'Lead Upload' },
    { id: 'balance', label: 'Lead Balance' },
  ];

  const handleTabClick = (tabId) => {
    if (tabId === 'hot') setShowHotLeadModal(true);
    if (tabId === 'balance') setShowBalanceModal(true);
    if (tabId === 'upload') navigate('/lead-upload');
  };

  const [kpis, setKpis] = useState([
    { title: 'Total Account', value: '0/0', icon: Layers },
    { title: 'Funded Acc.', value: '0/0', icon: PiggyBank },
    { title: 'Fund Target', value: '₹ 0', icon: Target },
    { title: 'From 0 Ac.', value: '₹ 0', icon: Briefcase },
    { title: 'Brokrage Target', value: '₹ 0', icon: TrendingUp },
    { title: 'Brokrage', value: '₹ 0', icon: Activity },
    { title: 'Follow ups', value: '0', icon: PhoneCall, linkTo: isEmployee ? '/leads' : '/calling' },
    { title: 'Leads Modified', value: '0', icon: Users, linkTo: '/leads' },
  ]);

  const [leadBalanceData, setLeadBalanceData] = useState([
    { label: 'Premium Lead', value: 0 },
    { label: 'HNI Lead', value: 0 },
    { label: 'Web Lead', value: 0 },
    { label: 'Fresh Lead', value: 0 },
    { label: 'SEO', value: 0 },
    { label: 'Pipe Line', value: 0 },
  ]);

  const [accuracyData, setAccuracyData] = useState([
    { data: 'Fresh Leads', count: 0 },
    { data: 'Call Back', count: 0 },
    { data: 'Intrested', count: 0 },
    { data: 'Busy', count: 0 },
    { data: 'Not Reachable', count: 0 },
    { data: 'Switch Off', count: 0 },
    { data: 'Not Intrested', count: 0 },
    { data: 'Followup', count: 0 },
    { data: 'Fund Pending', count: 0 },
    { data: 'Fund Added', count: 0 },
    { data: 'Trade Done', count: 0 },
    { data: 'Client', count: 0 },
    { data: 'Dispose', count: 0 },
    { data: 'Unalloted', count: 0 },
    { data: 'TOTAL', count: 0 },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [noticeRes, kpiRes, balanceRes, accuracyRes] = await Promise.all([
          api.get('/api/noticeboard').catch((err) => { console.error(err); return null; }),
          api.get('/api/dashboard/kpis').catch((err) => { console.error(err); return null; }),
          api.get('/api/dashboard/lead-balance').catch((err) => { console.error(err); return null; }),
          api.get('/api/dashboard/data-accuracy').catch((err) => { console.error(err); return null; })
        ]);

        if (noticeRes && noticeRes.data?.data) {
          setNotices(noticeRes.data.data);
        }

        if (kpiRes && kpiRes.data?.data && Array.isArray(kpiRes.data.data) && kpiRes.data.data.length > 0) {
          setKpis(prev => prev.map(p => {
            const found = kpiRes.data.data.find(k => k.title === p.title);
            return found ? { ...p, value: found.value } : p;
          }));
        }

        if (balanceRes && balanceRes.data?.data && Array.isArray(balanceRes.data.data) && balanceRes.data.data.length > 0) {
          setLeadBalanceData(balanceRes.data.data);
        }

        if (accuracyRes && accuracyRes.data?.data && Array.isArray(accuracyRes.data.data) && accuracyRes.data.data.length > 0) {
          setAccuracyData(accuracyRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      }
    };
    
    fetchData();
  }, []);

  // Filters State for Data Accuracy Report
  const [dataAccuracyFilters, setDataAccuracyFilters] = useState({
    leadSource: 'Lead Source',
    modifyDate: 'Modify Date',
    team: 'Team',
    fromDate: '',
    toDate: ''
  });

  // Filters State for Employee Performance Report
  const [empPerfFilters, setEmpPerfFilters] = useState({
    employee: 'Employee',
    team: 'Team'
  });

  const handleAccuracyFilterChange = (key, value) => {
    setDataAccuracyFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleEmpFilterChange = (key, value) => {
    setEmpPerfFilters(prev => ({ ...prev, [key]: value }));
  };

  // Fullscreen and Print logic
  const accuracyTableRef = useRef(null);
  const empTableRef = useRef(null);
  
  const [accuracyRows, setAccuracyRows] = useState(10);
  const [empRows, setEmpRows] = useState(10);
  const [accuracySearch, setAccuracySearch] = useState('');
  const [empSearch, setEmpSearch] = useState('');

  const handleFullScreen = (ref) => {
    if (!document.fullscreenElement) {
      if (ref.current) {
        ref.current.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable full-screen mode: ${err.message}`);
        });
      }
    } else {
      document.exitFullscreen();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12 w-full max-w-7xl mx-auto relative">
      
      {/* Notice Board Marquee / News Ticker */}
      <div className="bg-[#1f375b]/10 text-[#1f375b] border border-[#1f375b]/20 rounded-md py-2.5 px-4 flex items-center shadow-sm">
        <div className="font-bold flex items-center gap-2 whitespace-nowrap pr-4 border-r border-[#1f375b]/30">
          <AlertCircle size={18} className="animate-pulse text-[#06b6d4]" />
          <span>Latest Notices</span>
        </div>
        <div className="overflow-hidden w-full ml-4">
          <marquee scrollamount="6" className="block w-full text-sm font-medium">
            {notices.length > 0 ? notices.map((n, idx) => (
              <span key={n.id || idx} className="mx-8">
                🔔 <span className="font-bold">{n.createdBy} ({n.fromDate ? new Date(n.fromDate).toLocaleDateString('en-GB') : ''}):</span> {n.notice}
              </span>
            )) : (
              <span className="mx-8">🔔 <span className="font-bold">No new notices at the moment.</span></span>
            )}
          </marquee>
        </div>
      </div>

      {/* Top Tabs */}
      {!isEmployee && (
        <div className="flex gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`px-6 py-2 rounded-t-lg font-semibold text-sm transition-colors ${
                activeTab === tab.id 
                  ? 'bg-[#1f375b] text-white' 
                  : 'bg-gray-100 text-[#1f375b] hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* KPI Cards (4 per row) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => (
          <div 
            key={index} 
            onClick={() => kpi.linkTo && navigate(kpi.linkTo)}
            className="bg-white p-5 rounded-2xl shadow-sm border border-[#1f375b]/10 flex flex-col justify-between hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group cursor-pointer h-32"
          >
            {/* Background huge icon */}
            <div className="absolute right-[-15px] bottom-[-15px] opacity-[0.03] group-hover:scale-125 transition-transform duration-500 text-[#1f375b]">
              <kpi.icon size={90} strokeWidth={2} />
            </div>
            
            <div className="flex items-center gap-4 mb-2 z-10">
              <div className="bg-[#1f375b]/10 p-3 rounded-xl text-[#1f375b] group-hover:rotate-6 group-hover:scale-110 transition-all duration-300">
                <kpi.icon size={22} strokeWidth={2.5} />
              </div>
              <div className="flex flex-col">
                <p className="text-gray-400 text-[11px] font-bold uppercase tracking-wider mb-0.5">{kpi.title}</p>
                <h2 className="text-2xl font-extrabold text-[#1f375b] leading-none">{kpi.value}</h2>
              </div>
            </div>
            {/* A subtle colored line at the bottom to give it a premium feel */}
            <div className="absolute bottom-0 left-0 h-1 w-full bg-[#1f375b] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        ))}
      </div>

      {/* Panels Area: Lead Balance & Notice Board (Below KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        
        {/* Lead Balance Panel */}
        <div className="bg-[#eef2f6] rounded-lg border border-[#1f375b]/20 shadow-sm overflow-hidden h-52 flex flex-col">
          <div className="px-4 py-2 bg-[#1f375b]/10 border-b border-[#1f375b]/20 flex items-center gap-2">
            <Users size={16} className="text-[#1f375b]" />
            <h3 className="text-sm font-bold text-[#1f375b]">Lead Balance</h3>
          </div>
          <div className="p-4 flex-1 overflow-y-auto">
            <ul className="space-y-1.5">
              {leadBalanceData.map((item, index) => (
                <li key={index} className="flex justify-between text-sm text-[#1f375b] hover:bg-white/40 px-2 py-1 rounded transition-colors">
                  <span className="flex items-center gap-2">
                    <span className="text-[#1f375b]/60 font-mono text-xs w-4">{index + 1}</span> 
                    {item.label}
                  </span>
                  <span className="font-semibold">{item.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Notice Board Panel */}
        <div className="bg-[#eef2f6] rounded-lg border border-[#1f375b]/20 shadow-sm overflow-hidden h-52 flex flex-col">
          <div className="px-4 py-2 bg-[#1f375b]/10 border-b border-[#1f375b]/20 flex items-center gap-2">
            <AlertCircle size={16} className="text-[#1f375b]" />
            <h3 className="text-sm font-bold text-[#1f375b]">Notice Board</h3>
          </div>
          <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
            <ul className="space-y-3">
              {notices.length > 0 ? notices.slice(0, 10).map((n, idx) => (
                <li key={n.id || idx} className={`text-sm border-l-2 ${idx % 2 === 0 ? 'border-[#1f375b]' : 'border-[#06b6d4]'} pl-3 bg-white/40 p-2 rounded-r`}>
                  <p className="text-[#1f375b] font-bold">{n.createdBy} - {n.fromDate ? new Date(n.fromDate).toLocaleDateString('en-GB') : ''}</p>
                  <p className="text-xs text-[#1f375b]/80 mt-0.5 line-clamp-2">{n.notice}</p>
                </li>
              )) : (
                <li className="text-sm text-gray-500 text-center py-4">No notices available</li>
              )}
            </ul>
          </div>
        </div>
        
      </div>

      {/* Data Accuracy Report Table */}
      <div ref={accuracyTableRef} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mt-6 flex flex-col bg-white">
        <div className="bg-[#1f375b] px-5 py-3">
          <h3 className="text-sm font-semibold text-white">Data Accuracy Report</h3>
        </div>

        <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-4 bg-gray-50">
          <div className="w-48">
            <CustomDropdown 
              label="Lead Source" 
              options={['All Source', 'Premium Lead', 'HNI Lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipe Line']} 
              value={dataAccuracyFilters.leadSource} 
              onChange={(val) => handleAccuracyFilterChange('leadSource', val)} 
            />
          </div>
          
          <div className="w-48">
            <CustomDropdown 
              label="Modify Date" 
              options={['Create Date', 'Allot Date', 'Convert Date']} 
              value={dataAccuracyFilters.modifyDate} 
              onChange={(val) => handleAccuracyFilterChange('modifyDate', val)} 
            />
          </div>

          <div className="w-36 border-b border-gray-700 bg-[#1c1f26] rounded-sm px-2 overflow-hidden shadow-inner">
             <input 
              type="date" 
              defaultValue="2026-07-20" 
              className="w-full bg-transparent py-1.5 text-sm outline-none text-gray-200 cursor-pointer [color-scheme:dark]" 
            />
          </div>
          
          <div className="w-36 border-b border-gray-700 bg-[#1c1f26] rounded-sm px-2 overflow-hidden shadow-inner">
             <input 
              type="date" 
              defaultValue="2026-07-20" 
              className="w-full bg-transparent py-1.5 text-sm outline-none text-gray-200 cursor-pointer [color-scheme:dark]" 
            />
          </div>

          <div className="w-48">
            <CustomDropdown 
              label="Team" 
              options={['Rahul (Team Leader)', 'Priya (Team Leader)', 'Amit (Team Leader)']} 
              value={dataAccuracyFilters.team} 
              onChange={(val) => handleAccuracyFilterChange('team', val)} 
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
          <div className="flex items-center gap-2 border-b border-gray-300 pb-1 w-64">
            <Search size={16} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Search for records..." 
              value={accuracySearch}
              onChange={(e) => setAccuracySearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-gray-600"
            />
          </div>

          <div className="flex items-center gap-4 text-gray-600">
            <button onClick={() => handleFullScreen(accuracyTableRef)} className="hover:text-[#1f375b] transition-colors" title="Full Screen"><Maximize2 size={16} /></button>
            <button onClick={handlePrint} className="hover:text-[#1f375b] transition-colors" title="Print"><Printer size={16} /></button>
            <button onClick={() => alert('Download triggered')} className="hover:text-[#1f375b] transition-colors" title="Download"><Download size={16} /></button>
            <div className="w-28 relative -top-0.5 ml-2 z-20">
              <CustomDropdown 
                label="10 Rows" 
                options={['10 Rows', '25 Rows', '50 Rows']} 
                value={accuracyRows + ' Rows'} 
                onChange={(val) => setAccuracyRows(parseInt(val))} 
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto flex-1 bg-white">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="bg-[#1f375b] text-white">
              <tr>
                <th className="px-5 py-3 font-medium w-2/3">Data</th>
                <th className="px-5 py-3 font-medium w-1/3 text-right">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {accuracyData.map((row, idx) => (
                <tr key={idx} className={`transition-colors ${row.data === 'TOTAL' ? 'bg-gray-200 font-medium' : 'hover:bg-gray-50'}`}>
                  <td className="px-5 py-2 text-gray-700">{row.data}</td>
                  <td className="px-5 py-2 text-right">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="py-4 flex items-center justify-center text-sm text-gray-500 bg-white">
            Showing {accuracyData.length} entries
          </div>
        </div>
      </div>

      {/* Employee Performance Report */}
      <div ref={empTableRef} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mt-6 flex flex-col bg-white">
        <div className="bg-[#1f375b] px-5 py-3">
          <h3 className="text-sm font-semibold text-white">Employee Performance Report</h3>
        </div>

        <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-6 bg-gray-50">
          <div className="w-64">
            <CustomDropdown 
              label="Employee" 
              options={['Admin', 'SBA', 'ARM', 'TL']} 
              value={empPerfFilters.employee} 
              onChange={(val) => handleEmpFilterChange('employee', val)} 
            />
          </div>
          <div className="w-64">
            <CustomDropdown 
              label="Team" 
              options={['Rahul (Team Leader)', 'Priya (Team Leader)']} 
              value={empPerfFilters.team} 
              onChange={(val) => handleEmpFilterChange('team', val)} 
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
          <div className="flex items-center gap-2 border-b border-gray-300 pb-1 w-64">
            <Search size={16} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Search for records..." 
              value={empSearch}
              onChange={(e) => setEmpSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-gray-600"
            />
          </div>

          <div className="flex items-center gap-4 text-gray-600">
            <button onClick={() => handleFullScreen(empTableRef)} className="hover:text-[#1f375b] transition-colors" title="Full Screen"><Maximize2 size={16} /></button>
            <button onClick={handlePrint} className="hover:text-[#1f375b] transition-colors" title="Print"><Printer size={16} /></button>
            <button onClick={() => alert('Download triggered')} className="hover:text-[#1f375b] transition-colors" title="Download"><Download size={16} /></button>
            <div className="w-28 relative -top-0.5 ml-2 z-20">
              <CustomDropdown 
                label="10 Rows" 
                options={['10 Rows', '25 Rows', '50 Rows']} 
                value={empRows + ' Rows'} 
                onChange={(val) => setEmpRows(parseInt(val))} 
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[150px] flex flex-col bg-white p-4">
          <table className="w-full text-left text-sm text-gray-700 border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-[#1f375b] text-white">
              <tr>
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium text-center">Account</th>
                <th className="px-5 py-3 font-medium text-center">Funded</th>
                <th className="px-5 py-3 font-medium text-center">Fund</th>
                <th className="px-5 py-3 font-medium text-center">Action</th>
              </tr>
            </thead>
          </table>
          <div className="flex-1 flex flex-col items-center justify-center text-sm text-gray-400 p-6 bg-white">
            <span>---Please Select Employee---</span>
            <span className="mt-4 pt-4 border-t w-full text-center">Showing 0 to 0 of {empRows} entries</span>
          </div>
        </div>
      </div>

      {/* Monthly Graph Container */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mt-6">
        <div className="bg-[#1f375b] px-5 py-3">
          <h3 className="text-sm font-semibold text-white">Monthly Graph</h3>
        </div>
        <div className="p-6 h-[250px] flex flex-col justify-between relative text-xs text-gray-400">
          <div className="border-b border-gray-100 w-full absolute top-6 left-0 flex items-center">
            <span className="w-6 text-right pr-2">1</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          <div className="border-b border-gray-100 w-full absolute top-1/2 left-0 flex items-center -translate-y-1/2">
            <span className="w-6 text-right pr-2">0</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          <div className="border-b border-gray-100 w-full absolute bottom-6 left-0 flex items-center">
            <span className="w-6 text-right pr-2">-1</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          <div className="ml-6 flex-1 bg-gray-50/50 border border-[#1f375b]/10 rounded-sm"></div>
        </div>
      </div>

      {/* --- MODALS --- */}
      
      {/* Hot Lead Modal */}
      {showHotLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-[#f2f2f2] shadow-2xl w-full max-w-md border border-gray-300 p-8">
            <h2 className="text-xl text-[#1f375b] font-medium mb-6">Hot Lead</h2>
            
            <form className="space-y-4">
              <div className="grid grid-cols-[100px_1fr] items-center">
                <label className="text-sm text-gray-600">Source</label>
                <select className="w-full border-b border-gray-300 py-1 text-sm bg-transparent outline-none focus:border-[#1f375b]">
                  <option>Source</option>
                  <option>Premium Lead</option>
                </select>
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center border-b border-gray-300 pb-6">
                <label className="text-sm text-gray-600">Employee</label>
                <select className="w-full border-b border-gray-300 py-1 text-sm bg-transparent outline-none focus:border-[#1f375b]">
                  <option>Employee</option>
                  <option>Admin</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input type="text" placeholder="Name" className="w-1/2 border border-gray-400 p-1.5 text-sm outline-none focus:border-[#1f375b]" />
                <input type="text" placeholder="Mobile" className="w-1/2 border border-gray-400 p-1.5 text-sm outline-none focus:border-[#1f375b]" />
                <button type="button" className="bg-[#1f375b] text-white p-1.5 hover:bg-[#112440] transition-colors shadow-sm">
                  +
                </button>
              </div>

              <div className="flex justify-end gap-3 pt-6">
                <button type="button" className="bg-[#1f375b] text-white border border-[#1f375b] px-6 py-1.5 text-sm hover:bg-[#112440] transition-colors shadow-sm">
                  SEND
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowHotLeadModal(false)}
                  className="bg-[#1f375b] text-white px-5 py-1.5 text-sm hover:bg-[#112440] transition-colors shadow-sm"
                >
                  CLOSE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Balance Modal */}
      {showBalanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-[#f2f2f2] shadow-2xl w-full max-w-xl border border-gray-300 p-6">
            <h2 className="text-lg text-[#1f375b] font-medium mb-6">Lead Balance</h2>
            
            <table className="w-full text-left text-sm text-gray-800 border-collapse">
              <thead>
                <tr className="border-b border-gray-300 bg-[#1f375b] text-white">
                  <th className="py-2 px-3 font-medium w-12">#</th>
                  <th className="py-2 px-3 font-medium">Lead Source</th>
                  <th className="py-2 px-3 font-medium text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {leadBalanceData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-200/50 transition-colors bg-white">
                    <td className="py-2 px-3 font-medium">{idx + 1}</td>
                    <td className="py-2 px-3">{item.label}</td>
                    <td className="py-2 px-3 text-right">{item.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end pt-8">
              <button 
                type="button" 
                onClick={() => setShowBalanceModal(false)}
                className="bg-[#1f375b] text-white px-6 py-1.5 text-sm hover:bg-[#112440] transition-colors shadow-sm"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
