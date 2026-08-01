import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, RefreshCw, Maximize2, Minimize2, Printer, Download, FileSpreadsheet, FileText } from 'lucide-react';
import api from '../../api';
import CustomDropdown from '../../components/CustomDropdown';

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const defaultData = [];

const ToggleSwitch = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
      checked ? 'bg-green-500' : 'bg-gray-300'
    }`}
  >
    <span
      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-1'
      }`}
    />
  </button>
);

const EmployeeList = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddPage, setShowAddPage] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Download menu & Fullscreen states
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  const [profiles, setProfiles] = useState([]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/configuration/employees');
      // Ensure id is mapped to _id for existing frontend compatibility
      setRows((res.data.data || []).map(emp => ({ ...emp, id: emp._id, idxNum: emp.idxNum || 1 })));
    } catch (error) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const fetchProfiles = async () => {
    try {
      const res = await api.get('/api/configuration/profiles');
      setProfiles(res.data?.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchProfiles();
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        toast.error(`Error entering full screen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const downloadCSV = () => {
    const headers = ['#', 'Name', 'Profile', 'Mobile', 'Username', 'Extension', 'Status'];
    const csvRows = [headers.join(',')];
    filteredRows.forEach((r) => {
      csvRows.push([r.idxNum, `"${r.name}"`, `"${r.profile}"`, r.mobile, `"${r.username}"`, r.extension, r.status].join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_list.csv';
    a.click();
    setShowDownloadMenu(false);
    toast.success('CSV Downloaded!');
  };

  const downloadExcel = () => {
    downloadCSV(); // Simple CSV representation for Excel compatibility
    setShowDownloadMenu(false);
    toast.success('Excel File Generated!');
  };

  // Add Employee Form State
  const initialAddForm = {
    name: '',
    mobile: '',
    fathersName: '',
    email: '',
    state: '',
    city: '',
    dob: '',
    address: '',
    status: true,
    allBranch: true,
    username: '',
    password: 'admin123',
    profile: '',
    pastExperience: '',
    joiningDate: '',
    extension: '',
    description: ''
  };

  const [addForm, setAddForm] = useState(initialAddForm);

  // Edit employee form state
  const [editForm, setEditForm] = useState({
    name: '',
    mobile: '',
    fathersName: '',
    email: '',
    state: '',
    city: '',
    dob: '',
    address: '',
    status: true,
    allBranch: true,
    username: '',
    password: '',
    profile: 'SBA',
    pastExperience: '',
    joiningDate: '',
    extension: '',
    description: ''
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim()) {
      toast.error('Please enter Employee Name');
      return;
    }

    const payload = { ...addForm, status: addForm.status ? 'Active' : 'Inactive' };
    
    // Remove empty strings so optional express-validator rules don't fail (e.g., isEmail on "")
    Object.keys(payload).forEach(key => {
      if (payload[key] === '') delete payload[key];
    });

    try {
      await api.post('/api/configuration/employees', payload);
      setAddForm(initialAddForm);
      setShowAddPage(false);
      toast.success('Employee added successfully!');
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add employee');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await api.delete(`/api/configuration/employees/${id}`);
      toast.success('Employee deleted!');
      fetchEmployees();
    } catch (error) {
      toast.error('Failed to delete employee');
    }
  };

  const startEdit = (row) => {
    setEditingEmployee(row.id);
    setEditForm({
      name: row.name || '',
      mobile: row.mobile || '',
      fathersName: row.fathersName || '',
      email: row.email || '',
      state: row.state || '',
      city: row.city || '',
      dob: row.dob || '',
      address: row.address || '',
      status: row.status === 'Active',
      allBranch: row.allBranch !== false,
      username: row.username || '',
      password: row.password || '',
      profile: row.profile || 'SBA',
      pastExperience: row.pastExperience || '',
      joiningDate: row.joiningDate || '',
      extension: row.extension || '',
      description: row.description || ''
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    const payload = { ...editForm, status: editForm.status ? 'Active' : 'Inactive' };
    
    // Remove empty strings so optional express-validator rules don't fail
    Object.keys(payload).forEach(key => {
      if (payload[key] === '') delete payload[key];
    });

    try {
      await api.put(`/api/configuration/employees/${editingEmployee}`, payload);
      setEditingEmployee(null);
      toast.success('Employee updated successfully!');
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update employee');
    }
  };

  const handleToggleOuterAccess = async (id) => {
    const emp = rows.find(r => r.id === id);
    if(!emp) return;
    try {
      await api.put(`/api/configuration/employees/${id}`, { outerAccess: !emp.outerAccess });
      toast.success('Outer access status changed!');
      fetchEmployees();
    } catch(err) { toast.error('Error updating'); }
  };

  const handleToggleStatus = async (id) => {
    const emp = rows.find(r => r.id === id);
    if(!emp) return;
    try {
      await api.put(`/api/configuration/employees/${id}`, { status: emp.status === 'Active' ? 'Inactive' : 'Active' });
      toast.success('Employee status changed!');
      fetchEmployees();
    } catch(err) { toast.error('Error updating'); }
  };

  const filteredRows = rows.filter(row => 
    row.name.toLowerCase().includes(search.toLowerCase()) ||
    row.username.toLowerCase().includes(search.toLowerCase()) ||
    row.profile.toLowerCase().includes(search.toLowerCase()) ||
    row.mobile.includes(search)
  );

  const totalPages = Math.ceil(filteredRows.length / pageSize);
  const activePage = Math.min(currentPage, totalPages || 1);
  const paginatedRows = filteredRows.slice((activePage - 1) * pageSize, activePage * pageSize);

  // Render ADD EMPLOYEE View
  if (showAddPage) {
    return (
      <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Add Employee Header */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">ADD EMPLOYEE</h2>
            <button
              onClick={() => setShowAddPage(false)}
              className="w-9 h-9 bg-white border border-gray-300 text-gray-700 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>

          <form onSubmit={handleAddSubmit} className="space-y-6">

            {/* Basic Details Header */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
              <div className="bg-[#1f375b] text-white px-4 py-2.5 font-bold text-sm tracking-wide">
                Basic Details
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Name*</span>
                  <input
                    required
                    value={addForm.name}
                    onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Name"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Mobile</span>
                  <input
                    value={addForm.mobile}
                    onChange={e => setAddForm(f => ({ ...f, mobile: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Mobile"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Father's Name</span>
                  <input
                    value={addForm.fathersName}
                    onChange={e => setAddForm(f => ({ ...f, fathersName: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Father's Name"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Email</span>
                  <input
                    type="email"
                    value={addForm.email}
                    onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Email"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">State</span>
                  <div className="sm:w-2/3">
                    <CustomDropdown 
                      label="Select State"
                      options={INDIAN_STATES}
                      value={addForm.state}
                      onChange={v => setAddForm(f => ({ ...f, state: v === 'Select State' ? '' : v }))}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">City</span>
                  <input
                    value={addForm.city}
                    onChange={e => setAddForm(f => ({ ...f, city: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="City"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Date Of Birth</span>
                  <input
                    type="date"
                    value={addForm.dob}
                    onChange={e => setAddForm(f => ({ ...f, dob: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start border-b border-gray-100 py-1.5 gap-2 md:col-span-2">
                  <span className="sm:w-1/6 text-xs font-semibold text-gray-500 mt-1">Address</span>
                  <textarea
                    value={addForm.address}
                    onChange={e => setAddForm(f => ({ ...f, address: e.target.value }))}
                    className="sm:w-5/6 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 resize-none h-12"
                    placeholder="Start typing here..."
                  />
                </div>

              </div>
            </div>

            {/* Other Details */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
              <div className="bg-[#1f375b] text-white px-4 py-2.5 font-bold text-sm tracking-wide">
                Other Details
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Status</span>
                  <div className="sm:w-2/3"><ToggleSwitch checked={addForm.status} onChange={() => setAddForm(f => ({ ...f, status: !f.status }))} /></div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Username*</span>
                  <input
                    required
                    value={addForm.username}
                    onChange={e => setAddForm(f => ({ ...f, username: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Username"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Password*</span>
                  <input
                    required
                    type="password"
                    value={addForm.password}
                    onChange={e => setAddForm(f => ({ ...f, password: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Password"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Profile*</span>
                  <div className="sm:w-2/3">
                    <CustomDropdown 
                      label="Select Profile"
                      options={profiles.length > 0 ? profiles.map(p => p.name) : ['Admin', 'Manager', 'SBA', 'TL', 'ARM']}
                      value={addForm.profile}
                      onChange={v => setAddForm(f => ({ ...f, profile: v === 'Select Profile' ? '' : v }))}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Past Experience</span>
                  <div className="sm:w-2/3">
                    <CustomDropdown 
                      label="Not Started"
                      options={['1 Year', '2 Years', '3 Years']}
                      value={addForm.pastExperience}
                      onChange={v => setAddForm(f => ({ ...f, pastExperience: v === 'Not Started' ? '' : v }))}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Joining Date</span>
                  <input
                    type="date"
                    value={addForm.joiningDate}
                    onChange={e => setAddForm(f => ({ ...f, joiningDate: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Extension</span>
                  <input
                    value={addForm.extension}
                    onChange={e => setAddForm(f => ({ ...f, extension: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Calling Extension"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start border-b border-gray-100 py-1.5 gap-2 md:col-span-2">
                  <span className="sm:w-1/6 text-xs font-semibold text-gray-500 mt-1">Description</span>
                  <textarea
                    value={addForm.description}
                    onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))}
                    className="sm:w-5/6 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 resize-none h-12"
                    placeholder="Start typing here..."
                  />
                </div>

              </div>
            </div>

            {/* Save Button Container */}
            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="bg-[#22c55e] hover:bg-[#16a34a] text-white px-8 py-2 rounded font-medium text-sm transition-colors shadow-sm"
              >
                Save
              </button>
            </div>

          </form>

        </div>
      </div>
    );
  }

  // Render EDIT EMPLOYEE View
  if (editingEmployee !== null) {
    return (
      <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Edit Header */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">EDIT EMPLOYEE</h2>
            <button
              onClick={() => setEditingEmployee(null)}
              className="w-9 h-9 bg-white border border-gray-300 text-gray-700 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>

          <form onSubmit={saveEdit} className="space-y-6">

            {/* Basic Details */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
              <div className="bg-[#1f375b] text-white px-4 py-2.5 font-bold text-sm tracking-wide">
                Basic Details
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Name*</span>
                  <input
                    required value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Mobile</span>
                  <input
                    required value={editForm.mobile} onChange={e => setEditForm(f => ({ ...f, mobile: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Father's Name</span>
                  <input
                    value={editForm.fathersName} onChange={e => setEditForm(f => ({ ...f, fathersName: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Father's Name"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Email</span>
                  <input
                    type="email" value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="Email"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">State</span>
                  <div className="sm:w-2/3">
                    <CustomDropdown 
                      label="Select State"
                      options={INDIAN_STATES}
                      value={editForm.state}
                      onChange={v => setEditForm(f => ({ ...f, state: v === 'Select State' ? '' : v }))}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">City</span>
                  <input
                    value={editForm.city} onChange={e => setEditForm(f => ({ ...f, city: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                    placeholder="City"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Date Of Birth</span>
                  <input
                    type="date" value={editForm.dob} onChange={e => setEditForm(f => ({ ...f, dob: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start border-b border-gray-100 py-1.5 gap-2 md:col-span-2">
                  <span className="sm:w-1/6 text-xs font-semibold text-gray-500 mt-1">Address</span>
                  <textarea
                    value={editForm.address} onChange={e => setEditForm(f => ({ ...f, address: e.target.value }))}
                    className="sm:w-5/6 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 resize-none h-12"
                    placeholder="Start typing here..."
                  />
                </div>

              </div>
            </div>

            {/* Other Details */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
              <div className="bg-[#1f375b] text-white px-4 py-2.5 font-bold text-sm tracking-wide">
                Other Details
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Status</span>
                  <div className="sm:w-2/3"><ToggleSwitch checked={editForm.status} onChange={() => setEditForm(f => ({ ...f, status: !f.status }))} /></div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">All Branch</span>
                  <div className="sm:w-2/3"><ToggleSwitch checked={editForm.allBranch} onChange={() => setEditForm(f => ({ ...f, allBranch: !f.allBranch }))} /></div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Username*</span>
                  <input
                    required value={editForm.username} onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Password*</span>
                  <input
                    required value={editForm.password} onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Profile*</span>
                  <div className="sm:w-2/3">
                    <CustomDropdown 
                      label="Select Profile"
                      options={profiles.length > 0 ? profiles.map(p => p.name) : ['Admin', 'Manager', 'SBA', 'TL', 'ARM']}
                      value={editForm.profile}
                      onChange={v => setEditForm(f => ({ ...f, profile: v === 'Select Profile' ? '' : v }))}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Past Experience</span>
                  <div className="sm:w-2/3">
                    <CustomDropdown 
                      label="Not Started"
                      options={['1 Year', '2 Years', '3 Years']}
                      value={editForm.pastExperience}
                      onChange={v => setEditForm(f => ({ ...f, pastExperience: v === 'Not Started' ? '' : v }))}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Joining Date</span>
                  <input
                    type="date" value={editForm.joiningDate} onChange={e => setEditForm(f => ({ ...f, joiningDate: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-1.5 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-500">Extension</span>
                  <input
                    value={editForm.extension} onChange={e => setEditForm(f => ({ ...f, extension: e.target.value }))}
                    className="sm:w-2/3 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start border-b border-gray-100 py-1.5 gap-2 md:col-span-2">
                  <span className="sm:w-1/6 text-xs font-semibold text-gray-500 mt-1">Description</span>
                  <textarea
                    value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                    className="sm:w-5/6 focus:outline-none text-sm text-gray-800 bg-transparent py-0.5 resize-none h-12"
                    placeholder="Description"
                  />
                </div>

              </div>
            </div>

            {/* Save Button Container */}
            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="bg-[#22c55e] hover:bg-[#16a34a] text-white px-8 py-2 rounded font-medium text-sm transition-colors shadow-sm"
              >
                Save
              </button>
            </div>

          </form>

        </div>
      </div>
    );
  }

  // Main EMPLOYEE Table List View
  return (
    <div ref={containerRef} className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 bg-white">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Top Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">EMPLOYEE</h2>
          
          {/* Top-Right Header Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddPage(true)}
              className="w-9 h-9 bg-[#1f375b] text-white rounded-full flex items-center justify-center hover:bg-[#162b47] transition-all shadow-sm cursor-pointer"
              title="Add Employee"
            >
              <UserPlus size={18} />
            </button>
            <button
              onClick={onBack}
              className="w-9 h-9 bg-white border border-gray-300 text-gray-700 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm cursor-pointer"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 border border-gray-200 rounded-sm shadow-xs">
          
          {/* Search Input */}
          <div className="w-full sm:w-72 relative">
            <input
              type="text"
              placeholder="Search for records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:border-[#1f375b]"
            />
            <span className="absolute left-2.5 top-2 text-gray-400">🔍</span>
          </div>

          {/* Table Tools */}
          <div className="flex items-center gap-4 text-gray-600 text-xs w-full sm:w-auto justify-end">
            
            <div className="flex items-center gap-3 border-r border-gray-200 pr-4">
              <button title="Refresh" onClick={() => { fetchEmployees(); toast.success('List refreshed!'); }} className="hover:text-black transition-colors cursor-pointer">
                <RefreshCw size={15} />
              </button>
              
              {/* Fullscreen Toggle */}
              <button title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"} onClick={toggleFullScreen} className="hover:text-black transition-colors cursor-pointer">
                {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>

              <button title="Print" onClick={() => window.print()} className="hover:text-black transition-colors cursor-pointer">
                <Printer size={15} />
              </button>

              {/* Download Dropdown */}
              <div className="relative">
                <button
                  title="Download"
                  onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                  className="hover:text-black transition-colors cursor-pointer flex items-center"
                >
                  <Download size={15} />
                </button>

                {showDownloadMenu && (
                  <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow-md z-20 py-1">
                    <button
                      onClick={downloadCSV}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-100 flex items-center gap-2 cursor-pointer text-gray-700"
                    >
                      <FileText size={13} className="text-blue-600" />
                      CSV
                    </button>
                    <button
                      onClick={downloadExcel}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-100 flex items-center gap-2 cursor-pointer text-gray-700"
                    >
                      <FileSpreadsheet size={13} className="text-green-600" />
                      Excel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Page Size Selector */}
            <div className="flex items-center gap-1.5">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-[#1f375b] bg-white cursor-pointer"
              >
                <option value={10}>10 Rows</option>
                <option value={20}>20 Rows</option>
                <option value={50}>50 Rows</option>
              </select>
            </div>

          </div>

        </div>

        {/* Table Data Container */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] border-b border-gray-200">
                <th className="px-3 py-2.5 font-semibold text-center w-10">#</th>
                <th className="px-3 py-2.5 font-semibold">Name</th>
                <th className="px-3 py-2.5 font-semibold">Profile</th>
                <th className="px-3 py-2.5 font-semibold">Mobile</th>
                <th className="px-3 py-2.5 font-semibold">Username</th>
                <th className="px-3 py-2.5 font-semibold">Password</th>
                <th className="px-3 py-2.5 font-semibold">Extension</th>
                <th className="px-3 py-2.5 font-semibold text-center">Outer Access</th>
                <th className="px-3 py-2.5 font-semibold text-center">Status</th>
                <th className="px-3 py-2.5 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.map((row) => (
                <tr key={row._id || row.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 text-center text-gray-500 font-medium">{row.idxNum}</td>
                  <td className="px-3 py-2 text-gray-800 font-medium">{row.name}</td>
                  <td className="px-3 py-2 text-gray-600">{row.profile}</td>
                  <td className="px-3 py-2 text-gray-600">{row.mobile}</td>
                  <td className="px-3 py-2 text-gray-600">{row.username}</td>
                  <td className="px-3 py-2 text-gray-400 font-mono">**********</td>
                  <td className="px-3 py-2 text-gray-600">{row.extension}</td>
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={row.outerAccess}
                      onChange={() => handleToggleOuterAccess(row.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => handleToggleStatus(row.id)}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-semibold text-white transition-all cursor-pointer ${
                        row.status === 'Active' ? 'bg-[#22c55e] hover:bg-[#16a34a]' : 'bg-gray-400 hover:bg-gray-500'
                      }`}
                    >
                      {row.status}
                    </button>
                  </td>

                  {/* Colorful Edit and Delete Icons (As shown in screenshot) */}
                  <td className="px-3 py-2 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => startEdit(row)}
                        className="w-7 h-7 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded flex items-center justify-center transition-all cursor-pointer shadow-xs"
                        title="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      {row.id !== 1 && (
                        <button
                          onClick={() => handleDelete(row.id)}
                          className="w-7 h-7 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded flex items-center justify-center transition-all cursor-pointer shadow-xs"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedRows.length === 0 && (
                <tr>
                  <td colSpan="10" className="px-4 py-8 text-center text-gray-400">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-gray-500">
          <div>
            Showing {(activePage - 1) * pageSize + 1} to {Math.min(activePage * pageSize, filteredRows.length)} of {filteredRows.length} entries
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={activePage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="px-2.5 py-1 border border-gray-200 rounded disabled:opacity-40 hover:bg-gray-100 bg-white transition-colors cursor-pointer"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
              Math.max(0, activePage - 3),
              Math.min(totalPages, activePage + 2)
            ).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded text-xs transition-colors cursor-pointer ${
                  activePage === page
                    ? 'bg-[#1f375b] text-white font-medium'
                    : 'bg-white border border-gray-200 hover:bg-gray-100 text-gray-700'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              disabled={activePage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 border border-gray-200 rounded disabled:opacity-40 hover:bg-gray-100 bg-white transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default EmployeeList;



