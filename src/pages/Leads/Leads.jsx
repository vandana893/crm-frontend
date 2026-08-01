import React, { useState, useEffect } from 'react';
import { Download, Filter, Printer, Maximize2, RefreshCcw, Pencil, Phone, Ban, Trash2, Eye, X, Search, Check } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import CustomDropdown from '../../components/CustomDropdown';
import CustomDatePicker from '../../components/CustomDatePicker';
import EditLeadDisposedView from './EditLeadDisposedView';
import api from '../../api';


const tabsConfig = {
  'Leads': {
    subTabs: ['New Leads', 'Call Back', 'Intrested', 'Busy', 'Not Reachable', 'Switch Off', 'Not Intrested', 'Followup', 'Ac. Process', 'Ac. Denied', 'Ac. Approved'],
  },
  'Accounts': {
    subTabs: ['All Accounts', 'Ac. Process', 'Ac. Denied', 'Ac. Activated'],
  },
  'Fund Pending': {
    subTabs: ['All Funded', 'Pending', 'Trade Done'],
  },
  'Fund Process': {
    subTabs: [],
  },
  'Fund Approval': {
    subTabs: [],
  },
  'Funded': {
    subTabs: ['All Funded', 'Pending'],
  }
};

const filterOptions = {
  leadSource: ['Premium Lead', 'HNI Lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline', 'Fresh'],
  leadResponse: ['Call Back', 'Interested', 'Busy', 'Not Reachable', 'Switch Off', 'Not Interested', 'Followup'],
  profile: ['Admin', 'SBA', 'ARM', 'TL'],
  leadType: ['Normal Leads', 'Hot Leads', 'Instant Leads'],
  employee: ['Shivani Mehra', 'Harsh Bithare', 'Jayesh Soni', 'Himanshi Khatke', 'Ritik Parajapati', 'Divya choudhary', 'Himani Tomar', 'Devashish Thube', 'Akshay rai']
};

export default function Leads() {
  const [activeMainTab, setActiveMainTab] = useState('Leads');
  const [activeSubTab, setActiveSubTab] = useState(tabsConfig['Leads'].subTabs[7]); // default to Followup
  
  const [activeActionView, setActiveActionView] = useState(null); // null means standard table with subtabs

  const [editingLead, setEditingLead] = useState(null); // When set, renders the full-page EditLeadDisposedView
  const [editingCommentId, setEditingCommentId] = useState(null); // Tracks which row's comment is being edited
  const [rowsPerPage, setRowsPerPage] = useState('10 Rows');

  const handleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const [dataState, setDataState] = useState({});
  const [fetchableLeads, setFetchableLeads] = useState([]);
  const [isFetchingLead, setIsFetchingLead] = useState({});
  const [modalState, setModalState] = useState({ isOpen: false, type: null, rowData: null, extraData: null });
  const [employees, setEmployees] = useState([]);

  const fetchLeadsAndEmployees = async () => {
    try {
      const [leadsRes, empRes] = await Promise.all([
        api.get('/api/leads').catch((err) => { console.error(err); return null; }),
        api.get('/api/configuration/employees').catch((err) => { console.error(err); return null; })
      ]);
      
      if (empRes && empRes.data) {
        setEmployees(empRes.data.data || []);
      }

      if (leadsRes && leadsRes.data) {
        const leads = leadsRes.data.data || [];
        const formattedData = {
          'Call Back': [], 'Followup': [], 'Disposed': [],
          'Intrested': [], 'Busy': [], 'Not Reachable': [], 'Switch Off': [],
          'Not Intrested': [], 'New Leads': [], 'Hot Leads': [], 'Repeat': [],
          'Ac. Process': [], 'Ac. Denied': [], 'Ac. Approved': []
        };
        
        leads.forEach((lead, index) => {
           const row = {
             id: lead._id || lead.id,
             sno: `${index + 1}--[${(lead._id || lead.id).substring(0, 6)}]`,
             owner: lead.owner?.name || lead.owner || 'Unassigned',
             client: lead.clientName || lead.client || '',
             mobile: lead.mobile || lead.phone || '',
             response: lead.response || 'New',
             dmat: lead.dmat || false,
             comment: lead.comment || '',
             source: lead.source || 'Fresh Lead',
             date: lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '-',
             type: lead.type || 'Normal',
             callback: lead.callbackDate ? new Date(lead.callbackDate).toLocaleString() : '',
             fatherName: lead.fatherName || '-',
             state: lead.state || '-',
             city: lead.city || '-',
             address: lead.address || '-',
             segment: lead.segment || '-',
             profile: lead.profile || '-',
             experience: lead.experience || '-',
             investment: lead.investment || '-'
           };
           
           if(row.response === 'Call Back') formattedData['Call Back'].push(row);
           else if(row.response === 'Follow Up' || row.response === 'Followup') formattedData['Followup'].push(row);
           else if(row.response === 'Disposed') formattedData['Disposed'].push(row);
           else if(row.response === 'Interested') formattedData['Intrested'].push(row);
           else if(row.response === 'Busy') formattedData['Busy'].push(row);
           else if(row.response === 'Not Reachable') formattedData['Not Reachable'].push(row);
           else if(row.response === 'Switch Off') formattedData['Switch Off'].push(row);
           else if(row.response === 'Not Interested' || row.response === 'Not Intrested') formattedData['Not Intrested'].push(row);
           else if(row.response === 'New' || row.response === 'New Leads') formattedData['New Leads'].push(row);
           else if(row.response === 'Repeat') formattedData['Repeat'].push(row);
           else if(row.response === 'Ac. Process') formattedData['Ac. Process'].push(row);
           else if(row.response === 'Ac. Denied') formattedData['Ac. Denied'].push(row);
           else if(row.response === 'Ac. Approved') formattedData['Ac. Approved'].push(row);
           else formattedData['New Leads'].push(row);
           
           if(row.type === 'Hot') formattedData['Hot Leads'].push(row);
        });
        setDataState(formattedData);
      }
    } catch(error) {
       toast.error('Failed to load leads data');
    }
  };

  const loadFetchableLeads = async () => {
    try {
      const res = await api.get('/api/leads/fetchable');
      if (res.data && res.data.data) {
        setFetchableLeads(res.data.data.map((lead, index) => ({
          id: lead._id || lead.id,
          sno: `${index + 1}--[${(lead._id || lead.id).substring(0, 6)}]`,
          client: lead.clientName || lead.client || '',
          mobile: lead.mobile || lead.phone || '',
          source: lead.source || 'Fresh Lead',
          date: lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '-',
          type: lead.type || 'Normal',
        })));
      }
    } catch(err) {
      toast.error('Failed to load fetchable leads');
    }
  };

  const handleFetchLead = async (leadId) => {
    setIsFetchingLead(prev => ({ ...prev, [leadId]: true }));
    try {
      await api.patch(`/api/leads/fetch/${leadId}`);
      toast.success('Lead fetched successfully!');
      
      // Remove from fetchable list
      setFetchableLeads(prev => prev.filter(l => l.id !== leadId));
      
      // Refresh user's leads
      fetchLeadsAndEmployees();
    } catch(err) {
      toast.error(err.response?.data?.message || 'Failed to fetch lead');
      loadFetchableLeads(); // Reload fetchable leads list in case it's no longer available
    } finally {
      setIsFetchingLead(prev => ({ ...prev, [leadId]: false }));
    }
  };

  useEffect(() => { 
    fetchLeadsAndEmployees(); 
    if (activeActionView === 'FETCH_LEADS') {
      loadFetchableLeads();
    }
  }, [activeActionView]);
  
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    leadSource: '',
    leadResponse: '',
    profile: '',
    employee: '',
    mobile: '',
    fromDate: '',
    toDate: '',
    leadType: ''
  });

  const [addLeadForm, setAddLeadForm] = useState({
    employee: '', // Will hold employee ID
    leadSource: 'Fresh Lead',
    leadType: 'Normal',
    state: '',
    investment: '',
    profile: '',
    experience: '',
    leadResponse: 'New',
    name: '',
    mobile: '',
    fathersName: '',
    email: '',
    city: '',
    address: '',
    segment: '',
    callbackDate: '',
    description: ''
  });

  const handleSaveLead = async () => {
    if (!addLeadForm.employee || !addLeadForm.mobile) {
      toast.error('Employee and Mobile are required');
      return;
    }
    
    try {
      const payload = {
        owner: addLeadForm.employee,
        mobile: addLeadForm.mobile,
        source: addLeadForm.leadSource,
        type: addLeadForm.leadType,
        clientName: addLeadForm.name,
        email: addLeadForm.email,
        investment: addLeadForm.investment,
        response: addLeadForm.leadResponse,
        callbackDate: addLeadForm.callbackDate || undefined,
        comment: addLeadForm.description,
        fatherName: addLeadForm.fathersName,
        state: addLeadForm.state,
        city: addLeadForm.city,
        address: addLeadForm.address,
        segment: addLeadForm.segment,
        profile: addLeadForm.profile,
        experience: addLeadForm.experience,
      };

      await api.post('/api/leads', payload);
      toast.success('Lead saved successfully!');
      setActiveActionView(null);
      fetchLeadsAndEmployees();
      // Reset form
      setAddLeadForm({
        employee: '', leadSource: 'Fresh Lead', leadType: 'Normal', state: '', investment: '',
        profile: '', experience: '', leadResponse: 'New', name: '', mobile: '', fathersName: '',
        email: '', city: '', address: '', segment: '', callbackDate: '', description: ''
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save lead');
    }
  };

  const indianStates = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi'];

  const handleMainTabChange = (tab) => {
    setActiveMainTab(tab);
    setActiveSubTab(tabsConfig[tab].subTabs[0] || null);
    setActiveActionView(null);
  };

  const handleCommentChange = (id, subTab, newValue) => {
    setDataState(prev => {
      const updatedList = [...(prev[subTab] || [])];
      const index = updatedList.findIndex(item => item.id === id);
      if (index !== -1) {
        updatedList[index] = { ...updatedList[index], comment: newValue };
      }
      return { ...prev, [subTab]: updatedList };
    });
  };

  const saveComment = async (id, comment) => {
    try {
      await api.patch(`/api/leads/${id}/comment`, { comment });
      toast.success('Comment saved successfully');
      fetchLeadsAndEmployees();
    } catch (err) {
      toast.error('Failed to save comment');
    }
  };

  const handleDeleteLead = (id) => {
    setModalState({ isOpen: true, type: 'DELETE_CONFIRM', rowData: { id } });
  };

  const handleUpdateResponse = async (id, newResponse) => {
    try {
      await api.patch(`/api/leads/${id}/response`, { response: newResponse });
      toast.success("Response updated successfully");
      fetchLeadsAndEmployees();
    } catch (err) {
      toast.error("Failed to update response");
    }
  };

  const openModal = (type, rowData = null, extraData = null) => {
    setModalState({ isOpen: true, type, rowData, extraData });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, type: null, rowData: null, extraData: null });
  };

  const triggerAction = (actionName) => {
    toast.success(`${actionName} action triggered successfully!`, {
      style: { background: '#1f375b', color: '#fff' }
    });
  };

  // Determine Page Title
  let pageTitle = `${(activeSubTab || activeMainTab).toUpperCase()} LEADS`;
  if (activeActionView === 'ADD_LEAD') pageTitle = ''; // Rendered inline
  else if (activeActionView === 'FOLLOW_UP') pageTitle = "TODAY'S FOLLOW UP";
  else if (activeActionView === 'DISPOSED') pageTitle = "DISPOSED LEADS";
  else if (activeActionView === 'REPEAT') pageTitle = "REPEAT LEADS";
  else if (activeActionView === 'HOT_LEADS') pageTitle = "HOT LEADS";

  // Determine Headers & Data based on View
  let currentHeaders = [];
  let currentData = [];
  let dataKey = activeSubTab;

  if (activeActionView === 'FOLLOW_UP') {
    currentHeaders = ['S.No.', 'Owner', 'Client Name', 'Mobile', 'Response', 'Callback', 'Source', 'Action'];
    dataKey = 'Followup';
  } else if (activeActionView === 'DISPOSED') {
    currentHeaders = ['S.No.', 'Owner', 'Client Name', 'Mobile', 'Response', 'Type', 'Source', 'Comment', 'Action'];
    dataKey = 'Disposed';
  } else if (activeActionView === 'REPEAT') {
    currentHeaders = ['S.No.', 'Owner', 'Client Name', 'Mobile', 'Response', 'Type', 'Source', 'Comment', 'Action'];
    dataKey = 'Repeat';
  } else if (activeActionView === 'HOT_LEADS') {
    currentHeaders = ['S.No.', 'Owner', 'Client Name', 'Mobile', 'Response', 'DMAT', 'Comment', 'Source', 'Action'];
    dataKey = 'Hot Leads';
  } else if (activeMainTab === 'Leads') {
    if (activeSubTab === 'New Leads') {
      currentHeaders = ['S.No.', 'Owner', 'Client Name', 'Mobile', 'Response', 'DMAT', 'Father Name', 'City', 'State', 'Address', 'Segment', 'Profile', 'Experience', 'Investment', 'Comment', 'Source', 'Action'];
    } else if (['Ac. Process', 'Ac. Denied', 'Ac. Approved'].includes(activeSubTab)) {
      currentHeaders = ['S.No.', 'Date', 'Added By', 'Client Name', 'Broker', 'Application No.', 'Client Id/Entity Code', 'Remark', 'Status', 'Action'];
    } else {
      currentHeaders = ['S.No.', 'Owner', 'Client Name', 'Mobile', 'Response', 'DMAT', 'Father Name', 'City', 'State', 'Address', 'Segment', 'Profile', 'Experience', 'Investment', 'Comment', 'Source', 'Date', 'Action'];
    }
  }

  currentData = dataState[dataKey] || [];

  // Apply filters
  if (isFiltersOpen) {
    currentData = currentData.filter(row => {
      if (filters.leadSource && row.source !== filters.leadSource) return false;
      if (filters.leadResponse && row.response !== filters.leadResponse) return false;
      if (filters.employee && !row.owner.toLowerCase().includes(filters.employee.toLowerCase())) return false;
      if (filters.mobile && !row.mobile.includes(filters.mobile)) return false;
      if (filters.fromDate && row.date !== filters.fromDate) return false;
      return true;
    });
  }

  const renderActionButtonsRow = () => {
    const isActionView = activeActionView !== null;
    const userStr = sessionStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { role: 'admin' };
    let rawRole = (user.role || 'admin').toLowerCase();
    const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
    const isEmployee = !isAdmin;

    let buttons = isActionView 
      ? [
          { id: 'ADD_LEAD', label: 'Add Leads' },
          { id: 'HOT_LEADS', label: 'Hot Leads' },
          { id: 'NEW_LEADS', label: 'New Leads' },
          { id: 'OLD_LEADS', label: 'Old Leads' },
          { id: 'FOLLOW_UP', label: 'Follow up' },
          { id: 'REPEAT', label: 'Repeat' },
          { id: 'DISPOSED', label: 'Disposed' },
        ]
      : [
          { id: 'ADD_LEAD', label: 'Add Leads' },
          { id: 'HOT_LEADS', label: 'Hot Leads' }, 
          { id: 'FOLLOW_UP', label: 'Follow up' },
          { id: 'REPEAT', label: 'Repeat' },
          { id: 'DISPOSED', label: 'Disposed' },
        ];

    if (isEmployee) {
      buttons = buttons.filter(btn => btn.id !== 'ADD_LEAD');
    }

    return (
      <div className="flex gap-2 mb-4 px-4 items-center">
        {activeActionView === 'ADD_LEAD' && (
          <span className="text-[#1f375b] font-bold mr-2 text-sm uppercase">Add Lead</span>
        )}
        {buttons.map(btn => (
          <button
            key={btn.id}
            onClick={() => {
              if (btn.id === 'NEW_LEADS') {
                setActiveActionView(null);
                setActiveSubTab('New Leads');
              } else if (btn.id === 'OLD_LEADS') {
                setActiveActionView(null);
                setActiveSubTab('Not Intrested');
              } else {
                setActiveActionView(btn.id);
              }
            }}
            className={`px-4 py-1.5 text-xs font-semibold rounded-sm shadow-sm transition-colors border ${
              activeActionView === btn.id 
                ? 'bg-[#1f375b] text-white border-[#1f375b]' 
                : 'bg-transparent text-gray-700 border-gray-300 hover:bg-gray-100 hover:border-gray-400'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="p-8 bg-white min-h-screen relative overflow-x-hidden max-w-full">
      <Toaster position="top-right" />

      {/* Global Modals (same as before) */}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm transition-opacity">
          {/* EXPORT DATA MODAL */}
          {modalState.type === 'EXPORT_DATA' && (
            <div className="bg-[#f2f2f2] shadow-xl w-[500px] overflow-hidden flex flex-col rounded-sm">
              <div className="px-6 py-4">
                <h3 className="text-gray-600 font-medium text-lg mb-6 tracking-wide">Export Data</h3>
                <button className="text-[#647c94] text-xl font-medium tracking-wide hover:text-blue-500 transition-colors">
                  Click here to download file !!!
                </button>
              </div>
              <div className="px-6 py-4 flex justify-end">
                <button onClick={closeModal} className="bg-[#f0f0f0] border border-gray-400 text-gray-800 px-4 py-1.5 text-sm hover:bg-gray-200 transition-colors">
                  CLOSE
                </button>
              </div>
            </div>
          )}

          {/* VIEW COMMENT MODAL */}
          {modalState.type === 'VIEW_COMMENT' && (
            <div className="bg-white shadow-xl w-[400px] overflow-hidden flex flex-col rounded-md border border-[#1f375b]/20">
              <div className="bg-[#1f375b] px-4 py-3 flex justify-between items-center">
                <h3 className="text-white font-semibold text-sm tracking-wide">View Comment</h3>
                <button onClick={closeModal} className="text-white/80 hover:text-white"><X size={18} /></button>
              </div>
              <div className="p-6 text-gray-700 text-sm whitespace-pre-wrap">
                {modalState.rowData?.comment || "No comment available."}
              </div>
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
                <button onClick={closeModal} className="bg-gray-200 text-gray-800 px-4 py-1.5 text-sm font-medium rounded-sm hover:bg-gray-300 transition-colors">
                  Close
                </button>
              </div>
            </div>
          )}

          {/* EDIT COMMENT MODAL */}
          {modalState.type === 'EDIT_COMMENT' && (
            <div className="bg-white shadow-xl w-[500px] overflow-hidden flex flex-col rounded-md border border-[#1f375b]/20">
              <div className="bg-[#1f375b] px-4 py-3 flex justify-between items-center">
                <h3 className="text-white font-semibold text-sm tracking-wide">Edit Comment</h3>
                <button onClick={closeModal} className="text-white/80 hover:text-white"><X size={18} /></button>
              </div>
              <div className="p-4">
                <textarea 
                  autoFocus
                  className="w-full h-32 bg-gray-50 border border-gray-300 rounded-sm text-gray-900 font-medium text-sm p-3 resize-none focus:outline-none focus:border-[#1f375b] focus:bg-white transition-colors"
                  value={modalState.rowData?.comment}
                  placeholder="Write your comment here..."
                  onChange={(e) => handleCommentChange(modalState.rowData.id, modalState.extraData?.dataKey, e.target.value)}
                ></textarea>
              </div>
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end gap-2">
                <button onClick={closeModal} className="bg-gray-200 text-gray-800 px-4 py-1.5 text-sm font-medium rounded-sm hover:bg-gray-300 transition-colors">
                  Close
                </button>
                <button onClick={() => { closeModal(); saveComment(modalState.rowData.id, modalState.rowData.comment); }} className="bg-[#1f375b] text-white px-6 py-1.5 text-sm font-medium rounded-sm hover:bg-[#112440] transition-colors">
                  Save
                </button>
              </div>
            </div>
          )}

          {/* DELETE CONFIRM MODAL */}
          {modalState.type === 'DELETE_CONFIRM' && (
            <div className="bg-white shadow-xl w-[400px] overflow-hidden flex flex-col rounded-md border border-[#1f375b]/20">
              <div className="bg-[#1f375b] px-4 py-3 flex justify-between items-center">
                <h3 className="text-white font-semibold text-sm tracking-wide">Confirm Delete</h3>
                <button onClick={closeModal} className="text-white/80 hover:text-white"><X size={18} /></button>
              </div>
              <div className="p-6 text-gray-700 text-sm text-center">
                Are you sure you want to delete this lead? This action cannot be undone.
              </div>
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end gap-2">
                <button onClick={closeModal} className="bg-gray-200 text-gray-800 px-4 py-1.5 text-sm font-medium rounded-sm hover:bg-gray-300 transition-colors">
                  Cancel
                </button>
                <button 
                  onClick={async () => {
                    try {
                      await api.delete(`/api/leads/${modalState.rowData.id}`);
                      toast.success("Lead deleted successfully");
                      fetchLeadsAndEmployees();
                      closeModal();
                    } catch (err) {
                      toast.error("Failed to delete lead");
                    }
                  }} 
                  className="bg-red-600 text-white px-6 py-1.5 text-sm font-medium rounded-sm hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          )}
          {/* ... other modals (omitted for brevity, assume they exist) */}
        </div>
      )}

      {editingLead ? (
        <EditLeadDisposedView leadData={editingLead} onBack={() => setEditingLead(null)} />
      ) : (
        <>
          {/* Page Title & Top Right Actions */}
      <div className="flex justify-between items-center mb-6 mt-2">
        <h1 className="text-xl text-gray-700 tracking-wide uppercase">{pageTitle}</h1>
        <div className="flex gap-2">
          {(() => {
            const userStr = sessionStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : { role: 'admin' };
            const rawRole = (user.role || 'admin').toLowerCase();
            const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
            const isEmployee = !isAdmin;
            
            return isEmployee && (
              <button onClick={() => { setActiveActionView('FETCH_LEADS'); setActiveSubTab(null); }} className="flex items-center gap-2 bg-[#1f375b] text-white px-4 py-1.5 text-sm font-medium rounded-sm shadow-sm hover:bg-[#112440] transition-colors">
                <Download size={14} className="rotate-180" /> Fetch Leads
              </button>
            );
          })()}
          <button onClick={() => openModal('EXPORT_DATA')} className="flex items-center gap-2 bg-[#1f375b] text-white px-4 py-1.5 text-sm font-medium rounded-sm shadow-sm hover:bg-[#112440] transition-colors">
            <Download size={14} /> Export
          </button>
          <button onClick={() => setIsFiltersOpen(!isFiltersOpen)} className="flex items-center gap-2 bg-[#1f375b] text-white px-4 py-1.5 text-sm font-medium rounded-sm shadow-sm hover:bg-[#112440] transition-colors">
            <Filter size={14} /> Filters
          </button>
        </div>
      </div>

      {/* Main Tabs (only show if not in an action view) */}
      {!activeActionView && (
        <div className="flex flex-wrap border-b border-gray-300 mb-4">
          {Object.keys(tabsConfig).map(tab => (
            <button
              key={tab}
              onClick={() => handleMainTabChange(tab)}
              className={`px-5 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
                activeMainTab === tab 
                  ? 'text-[#1f375b] border-[#1f375b]' 
                  : 'text-gray-500 border-transparent hover:text-[#1f375b] hover:border-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* Sub Tabs (only show if not in an action view) */}
      {!activeActionView && tabsConfig[activeMainTab].subTabs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4 pb-2">
          {tabsConfig[activeMainTab].subTabs.map(subTab => (
            <button
              key={subTab}
              onClick={() => setActiveSubTab(subTab)}
              className={`text-sm font-medium transition-colors border rounded-full px-5 py-1 shadow-sm ${
                activeSubTab === subTab 
                  ? 'bg-[#1f375b] text-white border-[#1f375b]' 
                  : 'bg-white text-[#1f375b] border-transparent hover:border-[#1f375b]'
              }`}
            >
              {subTab}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-4 items-start w-full">
        <div className="flex-1 min-w-0 overflow-x-hidden">
          {/* Content Area Box */}
          <div className="border-t border-l border-r border-gray-300 border-dashed rounded-t-md bg-[#f9fafb] pt-4 mt-2 min-h-[500px]">
        
        {/* Inner Action Buttons Row */}
        {renderActionButtonsRow()}

        {/* View Selection */}
        {activeActionView === 'ADD_LEAD' ? (
          <div className="p-4">
            <div className="mb-6 shadow-sm rounded-md border border-[#1f375b]/10 bg-white">
              <div className="bg-[#1f375b] text-white p-2.5 font-semibold text-sm tracking-wide rounded-t-md">
                Basic Details
              </div>
              <div className="p-6 grid grid-cols-4 gap-x-12 gap-y-6">
                <div className="col-span-1 border-b border-gray-200 relative z-[60]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Employee</label>
                  <select className="w-full text-sm pb-1 outline-none text-gray-900 bg-transparent" value={addLeadForm.employee} onChange={e => setAddLeadForm({...addLeadForm, employee: e.target.value})}>
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id || emp._id} value={emp.user ? (typeof emp.user === 'object' ? (emp.user._id || emp.user.id) : emp.user) : (emp._id || emp.id)}>{emp.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-1 border-b border-gray-200 relative z-[60]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Lead Source</label>
                  <CustomDropdown label="Premium Lead" options={filterOptions.leadSource} value={addLeadForm.leadSource} onChange={(v) => setAddLeadForm({...addLeadForm, leadSource: v})} />
                </div>
                <div className="col-span-1 border-b border-gray-200 relative z-[60]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Lead Type</label>
                  <CustomDropdown label="Normal" options={['Normal', 'Hot', 'Instant']} value={addLeadForm.leadType} onChange={(v) => setAddLeadForm({...addLeadForm, leadType: v})} />
                </div>
                <div className="col-span-1"></div>

                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Name</label>
                  <input type="text" className="w-full text-sm pb-1 outline-none text-gray-900 font-semibold bg-transparent" value={addLeadForm.name} onChange={e => setAddLeadForm({...addLeadForm, name: e.target.value})} />
                </div>
                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Mobile</label>
                  <input type="text" className="w-full text-sm pb-1 outline-none text-gray-900 font-semibold bg-transparent" value={addLeadForm.mobile} onChange={e => setAddLeadForm({...addLeadForm, mobile: e.target.value})} />
                </div>

                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Father's Name</label>
                  <input type="text" className="w-full text-sm pb-1 outline-none text-gray-900 font-semibold bg-transparent" value={addLeadForm.fathersName} onChange={e => setAddLeadForm({...addLeadForm, fathersName: e.target.value})} />
                </div>
                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Email</label>
                  <input type="text" className="w-full text-sm pb-1 outline-none text-gray-900 font-semibold bg-transparent" value={addLeadForm.email} onChange={e => setAddLeadForm({...addLeadForm, email: e.target.value})} />
                </div>

                <div className="col-span-2 border-b border-gray-200 relative z-[50]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">State</label>
                  <CustomDropdown label="Select State" options={indianStates} value={addLeadForm.state} onChange={(v) => setAddLeadForm({...addLeadForm, state: v})} />
                </div>
                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">City</label>
                  <input type="text" className="w-full text-sm pb-1 outline-none text-gray-900 font-semibold bg-transparent" value={addLeadForm.city} onChange={e => setAddLeadForm({...addLeadForm, city: e.target.value})} />
                </div>

                <div className="col-span-4 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Address</label>
                  <textarea className="w-full text-sm pb-1 outline-none resize-none text-gray-900 font-semibold bg-transparent h-10" placeholder="Start typing here..." value={addLeadForm.address} onChange={e => setAddLeadForm({...addLeadForm, address: e.target.value})}></textarea>
                </div>
              </div>
            </div>

            <div className="mb-6 shadow-sm rounded-md border border-[#1f375b]/10 bg-white">
              <div className="bg-[#1f375b] text-white p-2.5 font-semibold text-sm tracking-wide rounded-t-md">
                Investment Details
              </div>
              <div className="p-6 grid grid-cols-4 gap-x-12 gap-y-6">
                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Segment</label>
                  <input type="text" className="w-full text-sm pb-1 outline-none text-gray-900 font-semibold bg-transparent" value={addLeadForm.segment} onChange={e => setAddLeadForm({...addLeadForm, segment: e.target.value})} />
                </div>
                <div className="col-span-2 border-b border-gray-200 relative z-[40]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Investment</label>
                  <CustomDropdown label="Select Investment" options={['Below 50k', '50k to 1 lac', '1 lac to 5 lac', '5 lac to 10 lac', '10 lac +']} value={addLeadForm.investment} onChange={(v) => setAddLeadForm({...addLeadForm, investment: v})} />
                </div>
                
                <div className="col-span-2 border-b border-gray-200 relative z-[30]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Profile</label>
                  <CustomDropdown label="Select Profile" options={['Trader', 'Businessmen', 'Student', 'Investor', 'Dabba Tracker', 'Fresher']} value={addLeadForm.profile} onChange={(v) => setAddLeadForm({...addLeadForm, profile: v})} />
                </div>
                <div className="col-span-2 border-b border-gray-200 relative z-[30]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Experience</label>
                  <CustomDropdown label="Select Experience" options={['Not Started', 'Fresher', 'Below 1 Year', '1-5 Year', '5-10 Year']} value={addLeadForm.experience} onChange={(v) => setAddLeadForm({...addLeadForm, experience: v})} />
                </div>

                <div className="col-span-2 border-b border-gray-200 relative z-[20]">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Lead Response</label>
                  <CustomDropdown label="Select Response" options={['Busy', 'Switch Off', 'Not Reachable', 'Interested', 'Followup', 'Fund Pending', 'Fund Added', 'Trade Done', 'Call Back']} value={addLeadForm.leadResponse} onChange={(v) => setAddLeadForm({...addLeadForm, leadResponse: v})} />
                </div>
                <div className="col-span-2 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Call Back Date</label>
                  <input type="datetime-local" className="w-full text-sm pb-1 outline-none text-gray-900 bg-transparent" value={addLeadForm.callbackDate} onChange={e => setAddLeadForm({...addLeadForm, callbackDate: e.target.value})} />
                </div>

                <div className="col-span-4 border-b border-gray-200">
                  <label className="text-xs text-[#1f375b] font-bold mb-1 block">Description</label>
                  <textarea className="w-full text-sm pb-1 outline-none resize-none text-gray-900 font-semibold bg-transparent h-10" placeholder="Start typing here..." value={addLeadForm.description} onChange={e => setAddLeadForm({...addLeadForm, description: e.target.value})}></textarea>
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-4 pb-8">
              <button onClick={handleSaveLead} className="bg-[#1f375b] text-white px-8 py-2 rounded-sm shadow-sm hover:bg-[#112440] transition-colors font-medium">
                Save
              </button>
            </div>
          </div>
        ) : activeActionView === 'FETCH_LEADS' ? (
          <div className="p-4">
            <div className="mb-6 shadow-sm rounded-md border border-[#1f375b]/10 bg-white">
              <div className="bg-[#1f375b] text-white p-2.5 font-semibold text-sm tracking-wide rounded-t-md">
                Available Leads
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-700 whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-3 px-2 font-medium">S.No.</th>
                      <th className="pb-3 px-2 font-medium">Client Name</th>
                      <th className="pb-3 px-2 font-medium">Mobile</th>
                      <th className="pb-3 px-2 font-medium">Source</th>
                      <th className="pb-3 px-2 font-medium">Date</th>
                      <th className="pb-3 px-2 font-medium">Type</th>
                      <th className="pb-3 px-2 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {fetchableLeads.length > 0 ? (
                      fetchableLeads.map((row) => (
                        <tr key={row.id} className="hover:bg-gray-50">
                          <td className="py-3 px-2">{row.sno}</td>
                          <td className="py-3 px-2">{row.client}</td>
                          <td className="py-3 px-2">{row.mobile}</td>
                          <td className="py-3 px-2">{row.source}</td>
                          <td className="py-3 px-2">{row.date}</td>
                          <td className="py-3 px-2">{row.type}</td>
                          <td className="py-3 px-2">
                            <button 
                              onClick={() => handleFetchLead(row.id)}
                              disabled={isFetchingLead[row.id]}
                              className={`px-4 py-1 text-xs font-semibold rounded-sm text-white transition-colors ${
                                isFetchingLead[row.id] ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#1f375b] hover:bg-[#112440]'
                              }`}
                            >
                              {isFetchingLead[row.id] ? 'Fetching...' : 'Fetch'}
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="py-8 px-2 text-gray-500 font-medium text-center">
                          No available leads found to fetch
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Search and Top Icons Line for Tables */}
            <div className="flex justify-between items-center px-4 mb-6 relative mt-4">
              <div className="flex items-center text-gray-500 border-b border-gray-300 w-72 pb-1">
                <span className="text-sm mr-2 opacity-70">🔍</span>
                <input type="text" placeholder="Search for records..." className="bg-transparent outline-none text-sm w-full placeholder-gray-400" />
              </div>
              
              <div className="flex items-center gap-4 text-gray-500 absolute right-4 -top-8">
                <Maximize2 onClick={handleFullScreen} className="w-4 h-4 cursor-pointer hover:text-[#1f375b] transition-colors" title="Full Screen" />
                <Printer onClick={handlePrint} className="w-4 h-4 cursor-pointer hover:text-[#1f375b] transition-colors" title="Print" />
                <Download onClick={() => openModal('EXPORT_DATA')} className="w-4 h-4 cursor-pointer hover:text-[#1f375b] transition-colors" title="Download" />
              </div>
              
              <div className="flex items-center gap-2 text-gray-500 relative z-20">
                <span className="text-gray-400 font-bold mt-1">≡</span>
                <div className="w-28 relative -top-0.5">
                  <CustomDropdown 
                    label="10 Rows" 
                    options={['10 Rows', '25 Rows', '50 Rows']} 
                    value={rowsPerPage} 
                    onChange={(v) => setRowsPerPage(v)} 
                  />
                </div>
              </div>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto px-4 pb-4 border-b border-gray-300 border-dashed">
              <table className="w-full text-left text-sm text-gray-700 whitespace-nowrap">
                <thead>
                  <tr className="border-b border-gray-200">
                    {currentHeaders.map((header, idx) => (
                      <th key={idx} className="pb-3 px-2 font-medium">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentData.length > 0 ? (
                    currentData.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50">
                        {currentHeaders.map((header, idx) => {
                          switch (header) {
                            case 'S.No.':
                              return <td key={idx} className="py-3 px-2">{row.sno}</td>;
                            case 'Owner':
                              return (
                                <td key={idx} className="py-3 px-2">
                                  {row.owner.split('\n').map((line, i) => (
                                    <div key={i} className={i > 0 ? 'text-blue-500 italic text-xs' : ''}>{line}</div>
                                  ))}
                                </td>
                              );
                            case 'Client Name':
                              return <td key={idx} className="py-3 px-2">{row.client}</td>;
                            case 'Mobile':
                              return <td key={idx} className="py-3 px-2">{row.mobile}</td>;
                            case 'Response':
                              return (
                                <td key={idx} className="py-3 px-2">
                                  <div className="flex items-center gap-1 border-b border-gray-300 pb-0.5 inline-flex min-w-[110px] justify-between text-gray-600 relative">
                                    <select 
                                      className="bg-transparent outline-none cursor-pointer appearance-none w-full text-xs text-gray-700 z-10"
                                      value={row.response}
                                      onChange={(e) => handleUpdateResponse(row.id, e.target.value)}
                                    >
                                      <option value="New">New</option>
                                      <option value="Call Back">Call Back</option>
                                      <option value="Interested">Interested</option>
                                      <option value="Busy">Busy</option>
                                      <option value="Not Reachable">Not Reachable</option>
                                      <option value="Switch Off">Switch Off</option>
                                      <option value="Not Interested">Not Interested</option>
                                      <option value="Followup">Followup</option>
                                      <option value="Ac. Process">Ac. Process</option>
                                      <option value="Ac. Denied">Ac. Denied</option>
                                      <option value="Ac. Approved">Ac. Approved</option>
                                      <option value="Fund Pending">Fund Pending</option>
                                      <option value="Fund Added">Fund Added</option>
                                      <option value="Trade Done">Trade Done</option>
                                      <option value="Disposed">Disposed</option>
                                    </select>
                                    <span className="text-[10px] absolute right-1 pointer-events-none">▼</span>
                                  </div>
                                </td>
                              );
                            case 'DMAT':
                              return (
                                <td key={idx} className="py-3 px-2">
                                  <input type="checkbox" checked={row.dmat} onChange={() => {}} className="w-3.5 h-3.5 cursor-pointer accent-blue-500" />
                                </td>
                              );
                            case 'Callback':
                              return <td key={idx} className="py-3 px-2">{row.callback}</td>;
                            case 'Type':
                              return <td key={idx} className="py-3 px-2">{row.type}</td>;
                            case 'Source':
                              return <td key={idx} className="py-3 px-2">{row.source}</td>;
                            case 'Date':
                              return <td key={idx} className="py-3 px-2">{row.date}</td>;
                            case 'City':
                              return <td key={idx} className="py-3 px-2">{row.city}</td>;
                            case 'State':
                              return <td key={idx} className="py-3 px-2">{row.state}</td>;
                            case 'Father Name':
                              return <td key={idx} className="py-3 px-2">{row.fatherName}</td>;
                            case 'Address':
                              return <td key={idx} className="py-3 px-2 truncate max-w-[150px]" title={row.address}>{row.address}</td>;
                            case 'Segment':
                              return <td key={idx} className="py-3 px-2">{row.segment}</td>;
                            case 'Profile':
                              return <td key={idx} className="py-3 px-2">{row.profile}</td>;
                            case 'Experience':
                              return <td key={idx} className="py-3 px-2">{row.experience}</td>;
                            case 'Investment':
                              return <td key={idx} className="py-3 px-2">{row.investment}</td>;
                            case 'Comment':
                              return (
                                <td key={idx} className="py-3 px-2">
                                  {activeActionView === 'DISPOSED' || activeActionView === 'REPEAT' ? (
                                    <div className="text-xs text-gray-500 truncate w-32">{row.comment || '-'}</div>
                                  ) : (
                                    <div className="relative w-48 flex items-start gap-1 group">
                                      <div className="relative flex-1">
                                        {editingCommentId === row.id ? (
                                          <textarea 
                                            autoFocus
                                            className="w-full h-14 bg-white border border-[#1f375b] rounded-sm text-gray-900 font-semibold text-xs p-1.5 resize-none focus:outline-none whitespace-normal"
                                            value={row.comment}
                                            placeholder="Comment here..."
                                            onChange={(e) => handleCommentChange(row.id, dataKey, e.target.value)}
                                            onBlur={() => { setEditingCommentId(null); saveComment(row.id, row.comment); }}
                                          ></textarea>
                                        ) : (
                                          <div onClick={() => setEditingCommentId(row.id)} className="w-full h-14 bg-gray-50 border border-transparent rounded-sm text-gray-700 text-xs p-1.5 overflow-hidden break-words cursor-text hover:bg-gray-100 transition-colors whitespace-normal">
                                            {row.comment || "Comment here..."}
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex flex-col gap-2 mt-1">
                                        <button onClick={() => openModal('VIEW_COMMENT', { row, dataKey })} className="text-gray-400 hover:text-[#1f375b] transition-colors" title="View in Popup"><Eye size={16} /></button>
                                        {editingCommentId === row.id ? (
                                          <button onClick={() => { setEditingCommentId(null); saveComment(row.id, row.comment); }} className="text-green-600 hover:text-green-700 transition-colors" title="Save Inline"><Check size={16} strokeWidth={3} /></button>
                                        ) : (
                                          <button onClick={() => openModal('EDIT_COMMENT', { row, dataKey })} className="text-gray-400 hover:text-[#1f375b] transition-colors" title="Edit in Popup"><Pencil size={14} /></button>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </td>
                              );
                            case 'Action':
                              return (
                                <td key={idx} className="py-3 px-2">
                                  <div className="flex gap-1.5 items-center">
                                    <button onClick={() => setEditingLead(row)} className="bg-green-500 text-white p-1 rounded-sm shadow-sm hover:bg-green-600 transition-colors"><Pencil size={12} /></button>
                                    <button onClick={() => toast('Call')} className="bg-blue-500 text-white p-1 rounded-sm shadow-sm hover:bg-blue-600 transition-colors"><Phone size={12} /></button>
                                    
                                    {(activeActionView === 'DISPOSED' || activeActionView === 'REPEAT') ? (
                                      <button onClick={() => toast('DND')} className="border border-gray-300 text-gray-600 px-1.5 py-0.5 text-[10px] rounded hover:bg-gray-100 font-medium">DND</button>
                                    ) : (
                                      <button onClick={() => handleDeleteLead(row.id)} className="bg-red-500 text-white p-1 rounded-sm shadow-sm hover:bg-red-600 transition-colors" title="Delete Lead"><Trash2 size={12} /></button>
                                    )}
                                  </div>
                                </td>
                              );
                            default:
                              return <td key={idx} className="py-3 px-2">-</td>;
                          }
                        })}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={currentHeaders.length} className="py-8 px-2 text-gray-500 font-medium text-center">
                        No matching records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              
              {/* Pagination Info inside border */}
              <div className="flex flex-col items-center justify-center pt-8 pb-8 text-gray-500 text-xs">
                <span className="mb-4">Showing {currentData.length > 0 ? `1 to ${currentData.length} of ${currentData.length}` : '0 to 0 of 0'} entries</span>
                <div className="flex gap-2">
                  <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 cursor-not-allowed">←</button>
                  <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 cursor-not-allowed">→</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      </div>

      {/* Side Filter Panel */}
      {isFiltersOpen && (
        <div className="w-80 flex-shrink-0 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden self-start mt-2 print:hidden">
          <div className="px-5 pt-4 pb-3 flex items-start justify-between border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-[#1f375b]">Filters</h3>
              <p className="text-xs text-gray-400 mt-0.5 font-medium">Narrow down your results</p>
            </div>
            <button onClick={() => setIsFiltersOpen(false)} className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors cursor-pointer">
              <X size={16} />
            </button>
          </div>
          
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Lead Source</label>
              <CustomDropdown options={filterOptions.leadSource} value={filters.leadSource === 'Lead Source' ? '' : filters.leadSource} onChange={(v) => setFilters({...filters, leadSource: v === 'Lead Source' ? '' : v})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Lead Response</label>
              <CustomDropdown options={filterOptions.leadResponse} value={filters.leadResponse === 'Lead Response' ? '' : filters.leadResponse} onChange={(v) => setFilters({...filters, leadResponse: v === 'Lead Response' ? '' : v})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Profile</label>
              <CustomDropdown options={filterOptions.profile} value={filters.profile === 'Profile' ? '' : filters.profile} onChange={(v) => setFilters({...filters, profile: v === 'Profile' ? '' : v})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Employee</label>
              <CustomDropdown options={filterOptions.employee} value={filters.employee === 'Employee' ? '' : filters.employee} onChange={(v) => setFilters({...filters, employee: v === 'Employee' ? '' : v})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Mobile</label>
              <input type="text" placeholder="Search mobile no..." className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#1f375b] shadow-sm placeholder-gray-300" value={filters.mobile} onChange={e => setFilters({...filters, mobile: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">From Date</label>
              <div className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700">
                <CustomDatePicker value={filters.fromDate} onChange={v => setFilters({...filters, fromDate: v})} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">To Date</label>
              <div className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700">
                <CustomDatePicker value={filters.toDate} onChange={v => setFilters({...filters, toDate: v})} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Lead Type</label>
              <CustomDropdown options={filterOptions.leadType} value={filters.leadType === 'Lead Type' ? '' : filters.leadType} onChange={(v) => setFilters({...filters, leadType: v === 'Lead Type' ? '' : v})} />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setFilters({ leadSource: '', leadResponse: '', profile: '', employee: '', mobile: '', fromDate: '', toDate: '', leadType: '' })} className="px-4 py-2 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-1/3 text-center">
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFiltersOpen(false);
                  toast.success("Filter applied");
                }}
                className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#1f375b] hover:bg-opacity-90 text-white shadow-sm active:scale-95 transition-all cursor-pointer flex-1 text-center"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
      
      {/* Footer / Copyright */}
      <div className="text-center text-xs text-gray-500 mt-8 mb-4">
        © ZENVORA v8.4. All rights reserved.
      </div>
        </>
      )}
    </div>
  );
}