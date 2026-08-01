import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

const ProfileList = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchProfiles = async () => {
    try {
      const res = await api.get('/api/configuration/profiles');
      setRows(res.data?.data || []);
    } catch (error) {
      toast.error('Failed to fetch profiles');
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const initialForm = {
    name: '',
    department: 'Sales',
    description: ''
  };

  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      await api.post('/api/configuration/profiles', form);
      setForm(initialForm);
      setShowAddModal(false);
      toast.success('Profile added successfully!');
      fetchProfiles();
    } catch (error) {
      toast.error('Failed to add profile');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/profiles/${id}`);
      toast.success('Profile deleted!');
      fetchProfiles();
    } catch (error) {
      toast.error('Failed to delete profile');
    }
  };

  const startEdit = (row) => {
    setEditId(row._id || row.id);
    setEditForm({ name: row.name, department: row.department, description: row.description });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/configuration/profiles/${editId}`, editForm);
      setEditId(null);
      toast.success('Profile updated!');
      fetchProfiles();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">PROFILE</h2>
          
          {/* Circular Header Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowAddModal(true); setEditId(null); }}
              className="w-9 h-9 bg-[#1f375b] text-white rounded-full flex items-center justify-center hover:bg-[#162b47] transition-all shadow-sm"
              title="Add Profile"
            >
              <UserPlus size={18} />
            </button>
            <button
              onClick={onBack}
              className="w-9 h-9 bg-white border border-gray-300 text-gray-700 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-4 py-3 font-semibold w-16 text-center">#</th>
                <th className="px-4 py-3 font-semibold w-[30%]">Profile Name</th>
                <th className="px-4 py-3 font-semibold w-[30%]">Department</th>
                <th className="px-4 py-3 font-semibold w-[30%]">Description</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-500 font-medium text-center">{index + 1}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.department}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.description || '-'}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button 
                        onClick={() => startEdit(row)} 
                        className="w-7 h-7 rounded-[4px] flex items-center justify-center bg-[#00c853] hover:bg-[#00b248] transition-colors" 
                        title="Edit"
                      >
                        <Pencil size={13} className="text-white" />
                      </button>
                      <button 
                        onClick={() => handleDelete(row._id || row.id)} 
                        className="w-7 h-7 rounded-[4px] flex items-center justify-center bg-[#ff2d37] hover:bg-[#e0262f] transition-colors" 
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
                  <td colSpan="5" className="px-4 py-12 text-center text-gray-400 text-sm">
                    No profiles found. Click the + icon to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ================= ADD PROFILE MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
          >
            {/* Header */}
            <div className="bg-[#1f375b] px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">Add Profile</h3>
                <p className="text-xs text-blue-100/80 mt-0.5">Enter details to create a new profile</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-700">Profile Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. SBA, ARM"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-700">Department</label>
                <select
                  value={form.department}
                  onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none transition bg-white"
                >
                  <option value="Sales">Sales</option>
                  <option value="Accounts">Accounts</option>
                  <option value="Research">Research</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-700">Description</label>
                <textarea
                  rows={3}
                  placeholder="Senior Business Analyst..."
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none transition resize-none"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="border-t bg-gray-50 px-6 py-3.5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium transition"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium transition shadow-sm"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= EDIT PROFILE SIDE DRAWER (OPEN FROM RIGHT) ================= */}
      {editId !== null && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
            
            {/* Panel Header */}
            <div className="bg-[#1f375b] px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white tracking-wide">
                  Edit Profile
                </h3>
                <p className="text-xs text-blue-100/80 mt-0.5">
                  Update profile information
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditId(null)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Panel Form Body */}
            <form id="edit-profile-form" onSubmit={saveEdit} className="p-6 space-y-4 text-xs text-gray-700 overflow-y-auto flex-1">
              
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-700">Profile Name</label>
                <input
                  required
                  type="text"
                  value={editForm.name}
                  onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-700">Department</label>
                <select
                  value={editForm.department}
                  onChange={e => setEditForm(f => ({ ...f, department: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none transition bg-white"
                >
                  <option value="Sales">Sales</option>
                  <option value="Accounts">Accounts</option>
                  <option value="Research">Research</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-700">Description</label>
                <textarea
                  rows={4}
                  value={editForm.description}
                  onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none transition resize-none"
                />
              </div>

            </form>

            {/* Panel Footer */}
            <div className="border-t bg-gray-50 px-6 py-3.5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditId(null)}
                className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-profile-form"
                className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium transition shadow-sm"
              >
                Update Changes
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ProfileList;



