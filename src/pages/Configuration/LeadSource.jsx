import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

// Simple Toggle Switch Component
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

const LeadSource = ({ onBack }) => {
  const [rows, setRows]         = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  
  const initialForm = { name: '', repeatAlert: false, description: '', addedBy: 'Admin' };
  const [form, setForm]         = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);

  useEffect(() => {
    fetchLeadSources();
  }, []);

  const fetchLeadSources = async () => {
    try {
      const res = await api.get('/api/configuration/lead-sources');
      setRows(res.data?.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch lead sources');
    }
  };

  /* ── Add ── */
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }
    try {
      await api.post('/api/configuration/lead-sources', form);
      setForm(initialForm);
      setShowForm(false);
      toast.success('Lead source added!');
      fetchLeadSources();
    } catch (error) {
      console.error(error);
      toast.error('Failed to add lead source');
    }
  };

  /* ── Delete ── */
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/lead-sources/${id}`);
      toast.success('Source deleted!');
      fetchLeadSources();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete source');
    }
  };

  /* ── Edit ── */
  const startEdit = (row) => {
    setEditId(row._id || row.id);
    setEditForm({ ...row });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    try {
      await api.put(`/api/configuration/lead-sources/${editId}`, editForm);
      setEditId(null);
      toast.success('Source updated!');
      fetchLeadSources();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update source');
    }
  };

  const cancelEdit = () => setEditId(null);

  const toggleRepeatAlert = async (id) => {
    const rowToToggle = rows.find(r => (r._id || r.id) === id);
    if (!rowToToggle) return;
    
    // Optimistic update
    setRows(prev => prev.map(r => 
      (r._id || r.id) === id ? { ...r, repeatAlert: !r.repeatAlert } : r
    ));

    try {
      await api.put(`/api/configuration/lead-sources/${id}`, { ...rowToToggle, repeatAlert: !rowToToggle.repeatAlert });
      toast.success('Repeat alert updated!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to update repeat alert');
      // Revert optimistic update on failure
      setRows(prev => prev.map(r => 
        (r._id || r.id) === id ? { ...r, repeatAlert: rowToToggle.repeatAlert } : r
      ));
    }
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">LEAD SOURCE</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowForm(v => !v); setEditId(null); }}
              className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition"
              title="Add Source"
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

        {/* ================= ADD LEAD SOURCE MODAL ================= */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              
              {/* Dark Blue Header */}
              <div className="bg-[#1c355e] text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold tracking-wide">
                    Add Lead Source
                  </h3>
                  <p className="text-xs text-blue-200 font-normal mt-0.5">
                    Create a new lead source category
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-gray-300 hover:text-white transition p-1"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <form onSubmit={handleAdd}>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Name"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="Start typing here..."
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                    />
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-5 py-1.5 border border-gray-300 text-gray-700 text-xs font-semibold rounded-md hover:bg-gray-100 transition"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-1.5 bg-[#1c355e] hover:bg-[#152a4a] text-white text-xs font-semibold rounded-md shadow-xs transition"
                  >
                    Save
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* ================= EDIT SIDE DRAWER (SAME UI, RIGHT SIDE SLIDE-IN) ================= */}
        {editId && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs">
            <div className="absolute inset-y-0 right-0 max-w-full flex">
              <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
                
                {/* Dark Blue Header */}
                <div className="bg-[#1c355e] text-white px-6 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold tracking-wide">
                      Edit Lead Source
                    </h3>
                    <p className="text-xs text-blue-200 font-normal mt-0.5">
                      Update lead source details
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-gray-300 hover:text-white transition p-1"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Form Body */}
                <form id="edit-lead-source-form" onSubmit={saveEdit} className="p-6 space-y-5 overflow-y-auto flex-1">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Name"
                      value={editForm.name}
                      onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="Start typing here..."
                      value={editForm.description}
                      onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Added By
                    </label>
                    <input
                      type="text"
                      placeholder="Added by"
                      value={editForm.addedBy}
                      onChange={e => setEditForm(f => ({ ...f, addedBy: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-semibold text-gray-700">
                      Repeat Alert
                    </span>
                    <ToggleSwitch 
                      checked={editForm.repeatAlert} 
                      onChange={() => setEditForm(f => ({ ...f, repeatAlert: !f.repeatAlert }))} 
                    />
                  </div>
                </form>

                {/* Footer Buttons */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-5 py-1.5 border border-gray-300 text-gray-700 text-xs font-semibold rounded-md hover:bg-gray-100 transition"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    form="edit-lead-source-form"
                    className="px-5 py-1.5 bg-[#1c355e] hover:bg-[#152a4a] text-white text-xs font-semibold rounded-md shadow-xs transition"
                  >
                    Update
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-5 py-3 font-semibold w-12">#</th>
                <th className="px-5 py-3 font-semibold w-48">Name</th>
                <th className="px-5 py-3 font-semibold w-32 text-center">Repeat Alert</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 font-semibold w-36">Added By</th>
                <th className="px-5 py-3 font-semibold w-24 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 text-sm text-gray-500 font-medium">{index + 1}</td>
                  <td className="px-5 py-3 text-sm text-gray-800 font-medium">{row.name}</td>
                  <td className="px-5 py-3 text-center">
                    <ToggleSwitch 
                      checked={row.repeatAlert} 
                      onChange={() => toggleRepeatAlert(row._id || row.id)} 
                    />
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">{row.description}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{row.addedBy}</td>
                  <td className="px-5 py-3 text-sm text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => startEdit(row)} className="w-7 h-7 rounded flex items-center justify-center bg-green-500 hover:bg-green-600 transition-colors" title="Edit"><Pencil size={13} className="text-white" /></button>
                      <button onClick={() => handleDelete(row._id || row.id)} className="w-7 h-7 rounded flex items-center justify-center bg-red-500 hover:bg-red-600 transition-colors" title="Delete"><Trash2 size={13} className="text-white" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-gray-400 text-sm">
                    No sources found. Click the + icon to add one.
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

export default LeadSource;



