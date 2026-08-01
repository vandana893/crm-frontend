import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

const FetchLimit = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  // Edit State for Modal Card
  const [editId, setEditId] = useState(null);

  const [allEmployees, setAllEmployees] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);

  const fetchLimits = async () => {
    try {
      const res = await api.get('/api/configuration/fetch-limit');
      setRows(res.data?.data || []);
    } catch (error) {
      toast.error('Failed to fetch fetch limits');
    }
  };

  useEffect(() => {
    fetchLimits();
    
    const fetchOptions = async () => {
      try {
        const [empRes, profRes] = await Promise.all([
          api.get('/api/configuration/employees'),
          api.get('/api/configuration/profiles')
        ]);
        setAllEmployees(empRes.data?.data?.map(e => e.name) || []);
        setAllProfiles(profRes.data?.data?.map(p => p.name) || []);
      } catch (err) {
        toast.error('Failed to load options');
      }
    };
    fetchOptions();
  }, []);
  const [editForm, setEditForm] = useState({
    availableLimit: 0,
    fetchLimit: 50,
    fetchCount: 15,
    leadSource: 'Fresh Lead',
    duration: '0',
    profiles: [],
    selectAll: true,
    employees: []
  });

  // Form state for Add Fetch Limit
  const [form, setForm] = useState({
    availableLimit: '',
    fetchLimit: '',
    fetchCount: '',
    leadSource: 'Premium Lead',
    duration: '',
    selectAll: false
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    const newEntry = {
      employees: [
        {
          role: 'SBA',
          names: ['Admin User']
        }
      ],
      availableLimit: Number(form.availableLimit) || 0,
      fetchLimit: Number(form.fetchLimit) || 0,
      fetchCount: Number(form.fetchCount) || 0,
      source: form.leadSource || 'Premium Lead',
      duration: form.duration || '',
      addedBy: 'Admin'
    };

    try {
      await api.post('/api/configuration/fetch-limit', newEntry);
      setShowForm(false);
      setForm({
        availableLimit: '',
        fetchLimit: '',
        fetchCount: '',
        leadSource: 'Premium Lead',
        duration: '',
        selectAll: false
      });
      toast.success('Fetch Limit added successfully!');
      fetchLimits();
    } catch (error) {
      toast.error('Failed to add fetch limit');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/fetch-limit/${id}`);
      toast.success('Limit deleted!');
      fetchLimits();
    } catch (error) {
      toast.error('Failed to delete fetch limit');
    }
  };

  /* ── Edit Modal Actions ── */
  const startEdit = (row) => {
    setEditId(row._id || row.id);
    const allEmpNames = row.employees ? row.employees.flatMap(e => e.names) : [];
    const allProfiles = row.employees ? row.employees.map(e => e.role) : [];
    setEditForm({
      availableLimit: row.availableLimit,
      fetchLimit: row.fetchLimit,
      fetchCount: row.fetchCount,
      leadSource: row.source,
      duration: row.duration || '0',
      profiles: allProfiles,
      selectAll: true,
      employees: allEmpNames
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/configuration/fetch-limit/${editId}`, editForm);
      setEditId(null);
      toast.success('Fetch limit updated!');
      fetchLimits();
    } catch (error) {
      toast.error('Failed to update fetch limit');
    }
  };

  const toggleEmployee = (empName) => {
    setEditForm(prev => {
      const exists = prev.employees.includes(empName);
      return {
        ...prev,
        employees: exists
          ? prev.employees.filter(n => n !== empName)
          : [...prev.employees, empName]
      };
    });
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-[95%] mx-auto space-y-3">

        {/* Top Header & Navigation */}
        <div>
          <div className="flex items-center justify-between mb-3 border-b border-gray-200 pb-2">
            <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">FETCH LIMIT</h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowForm(!showForm)}
                className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition shadow-sm"
                title="Add Limit"
              >
                <UserPlus size={18} className="text-white" />
              </button>
              <button
                onClick={onBack}
                className="w-9 h-9 rounded-full border border-gray-400 hover:bg-gray-100 flex items-center justify-center transition"
                title="Go back"
              >
                <ArrowLeft size={18} className="text-gray-800" />
              </button>
            </div>
          </div>
        </div>

        {/* ================= ADD FETCH LIMIT MODAL ================= */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <form
              onSubmit={handleAdd}
              className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
            >
              <div className="bg-[#1f375b] px-5 py-3.5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Add Fetch Limit
                  </h2>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Configure lead fetching limits
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-3.5 text-xs text-gray-700">
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="font-medium">Available Limit</label>
                  <input
                    type="number"
                    value={form.availableLimit}
                    onChange={e => setForm(f => ({ ...f, availableLimit: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="font-medium">Fetch Limit</label>
                  <input
                    type="number"
                    value={form.fetchLimit}
                    onChange={e => setForm(f => ({ ...f, fetchLimit: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="font-medium">Fetch Count</label>
                  <input
                    type="number"
                    value={form.fetchCount}
                    onChange={e => setForm(f => ({ ...f, fetchCount: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="font-medium">Lead Source</label>
                  <input
                    type="text"
                    value={form.leadSource}
                    onChange={e => setForm(f => ({ ...f, leadSource: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="font-medium">Duration (min)</label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="font-medium">Profile</label>
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.selectAll}
                      onChange={e => setForm(f => ({ ...f, selectAll: e.target.checked }))}
                      className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b]"
                    />
                    Select All
                  </label>
                </div>
              </div>

              <div className="border-t bg-gray-50 px-5 py-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= ENHANCED EDIT MODAL CARD (MATCHES PAGE THEME) ================= */}
        {editId && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-center items-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
              
              {/* Sleek Dark Navy Header */}
              <div className="bg-[#1f375b] px-6 py-3.5 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide">
                    Edit Fetch Limit Configuration
                  </h3>
                  <p className="text-[11px] text-blue-100/80 mt-0.5">
                    Update lead distribution limits and assigned members
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditId(null)}
                  className="text-white/70 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition"
                >
                  <X size={18} />
                </button>
              </div>
              
              <form id="edit-fetch-form" onSubmit={handleSaveEdit} className="p-6 space-y-3.5 text-xs text-gray-700 bg-gray-50/50">
                
                {/* Available Limit */}
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <label className="text-gray-600 font-semibold">Available Limit</label>
                  <input
                    type="number"
                    value={editForm.availableLimit}
                    onChange={e => setEditForm(f => ({ ...f, availableLimit: e.target.value }))}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] transition"
                  />
                </div>

                {/* Fetch Limit */}
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <label className="text-gray-600 font-semibold">Fetch Limit</label>
                  <input
                    type="number"
                    value={editForm.fetchLimit}
                    onChange={e => setEditForm(f => ({ ...f, fetchLimit: e.target.value }))}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] transition"
                  />
                </div>

                {/* Fetch Count */}
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <label className="text-gray-600 font-semibold">Fetch Count</label>
                  <input
                    type="number"
                    value={editForm.fetchCount}
                    onChange={e => setEditForm(f => ({ ...f, fetchCount: e.target.value }))}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] transition"
                  />
                </div>

                {/* Lead Source */}
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <label className="text-gray-600 font-semibold">Lead Source</label>
                  <input
                    type="text"
                    value={editForm.leadSource}
                    onChange={e => setEditForm(f => ({ ...f, leadSource: e.target.value }))}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] transition"
                  />
                </div>

                {/* Duration (min) */}
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <label className="text-gray-600 font-semibold">Duration (min)</label>
                  <input
                    type="text"
                    value={editForm.duration}
                    onChange={e => setEditForm(f => ({ ...f, duration: e.target.value }))}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] transition"
                  />
                </div>

                {/* Profile Badges */}
                <div className="grid grid-cols-[140px_1fr] items-center">
                  <label className="text-gray-600 font-semibold">Profile</label>
                  <div className="flex gap-2">
                    {editForm.profiles.map(p => (
                      <span key={p} className="bg-blue-50 text-[#1f375b] border border-blue-200 px-2.5 py-0.5 rounded-md text-[11px] font-medium flex items-center gap-1">
                        ✕ {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Select All Checkbox & Employee List */}
                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      id="editSelectAll"
                      checked={editForm.selectAll}
                      onChange={e => {
                        const checked = e.target.checked;
                        setEditForm(f => ({
                          ...f,
                          selectAll: checked,
                          employees: checked ? allEmployees : []
                        }));
                      }}
                      className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b]"
                    />
                    <label htmlFor="editSelectAll" className="text-gray-700 font-semibold cursor-pointer">
                      Select All
                    </label>
                  </div>

                  <div className="grid grid-cols-4 gap-y-2.5 gap-x-3 max-h-48 overflow-y-auto pr-1 bg-white p-3.5 rounded-lg border border-gray-200 shadow-inner">
                    {allEmployees.map((emp, i) => (
                      <label key={i} className="flex items-center gap-2 text-[11px] text-gray-700 hover:text-[#1f375b] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editForm.employees.includes(emp)}
                          onChange={() => toggleEmployee(emp)}
                          className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b]"
                        />
                        <span className="truncate">{emp}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-200 mt-2">
                  <button
                    type="button"
                    onClick={() => setEditId(null)}
                    className="px-5 py-1.5 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 font-medium rounded-lg text-xs transition"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-1.5 bg-[#1f375b] hover:bg-[#18304f] text-white font-medium rounded-lg text-xs shadow-xs transition"
                  >
                    Save Changes
                  </button>
                </div>

              </form>

            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-4 py-3 font-semibold w-12 text-center">#</th>
                <th className="px-4 py-3 font-semibold w-[300px]">Employee</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Available Limit</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Fetch Limit</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Fetch Count</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Source</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Duration</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Added By</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors align-top">
                  <td className="px-4 py-4 text-sm text-gray-500 font-medium text-center">{index + 1}</td>
                  
                  {/* Employee List */}
                  <td className="px-4 py-4 text-sm text-gray-800">
                    <ul className="space-y-3">
                      {row.employees && row.employees.map((empGroup, gIdx) => (
                        <li key={gIdx}>
                          <div className="flex items-center gap-1.5 font-medium mb-1">
                            <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                            {empGroup.role}
                          </div>
                          <ul className="pl-5 space-y-0.5">
                            {empGroup.names.map((name, nIdx) => (
                              <li key={nIdx} className="text-gray-600 text-xs flex items-center gap-1.5">
                                <span className="w-1 h-1 bg-gray-400 rotate-45"></span>
                                {name}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </td>

                  <td className="px-4 py-4 text-sm text-gray-600 text-center">{row.availableLimit}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 text-center">{row.fetchLimit}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 text-center">{row.fetchCount}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 text-center">{row.source}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 text-center">{row.duration || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 text-center">{row.addedBy}</td>
                  
                  <td className="px-4 py-4 text-sm text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button 
                        onClick={() => startEdit(row)}
                        className="w-7 h-7 rounded flex items-center justify-center bg-green-500 hover:bg-green-600 transition-colors shadow-xs" 
                        title="Edit"
                      >
                        <Pencil size={13} className="text-white" />
                      </button>
                      <button 
                        onClick={() => handleDelete(row._id || row.id)} 
                        className="w-7 h-7 rounded flex items-center justify-center bg-red-500 hover:bg-red-600 transition-colors shadow-xs" 
                        title="Delete"
                      >
                        <Trash2 size={13} className="text-white" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-4 py-12 text-center text-gray-400 text-sm">
                    No limits found. Click the + icon to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default FetchLimit;



