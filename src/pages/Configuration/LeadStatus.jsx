import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

const allResponses = [
  'Call Back', 'Intrested', 'Busy', 'Not Reachable', 'Switch Off',
  'Not Intrested', 'Followup', 'Fund Pending', 'Fund Added', 'Trade Done'
];

const LeadStatus = ({ onBack }) => {
  const [rows, setRows]         = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState({ name: '', responses: [] });
  const [editForm, setEditForm] = useState({ name: '', responses: [] });

  useEffect(() => {
    fetchLeadStatuses();
  }, []);

  const fetchLeadStatuses = async () => {
    try {
      const res = await api.get('/api/configuration/lead-statuses');
      setRows(res.data?.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch lead statuses');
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
      await api.post('/api/configuration/lead-statuses', form);
      setForm({ name: '', responses: [] });
      setShowForm(false);
      toast.success('Lead status added!');
      fetchLeadStatuses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to add lead status');
    }
  };

  /* ── Delete ── */
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/lead-statuses/${id}`);
      toast.success('Status deleted!');
      fetchLeadStatuses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete status');
    }
  };

  /* ── Edit ── */
  const startEdit = (row) => {
    setEditId(row._id || row.id);
    setEditForm({ name: row.name, responses: [...row.responses] });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    try {
      await api.put(`/api/configuration/lead-statuses/${editId}`, editForm);
      setEditId(null);
      toast.success('Status updated!');
      fetchLeadStatuses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update status');
    }
  };

  const cancelEdit = () => setEditId(null);

  const toggleResponse = (resp, formSetter, currentForm) => {
    const has = currentForm.responses.includes(resp);
    formSetter({
      ...currentForm,
      responses: has
        ? currentForm.responses.filter(r => r !== resp)
        : [...currentForm.responses, resp]
    });
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">
      <div className="max-w-5xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">LEAD STATUS</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowForm(v => !v); setEditId(null); }}
              className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition"
              title="Add Status"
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

        {/* ================= ADD LEAD STATUS MODAL ================= */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              
              {/* Dark Blue Header */}
              <div className="bg-[#1c355e] text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold tracking-wide">
                    Add Lead Status
                  </h3>
                  <p className="text-xs text-blue-200 font-normal mt-0.5">
                    Create a new lead status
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

              {/* Modal Body */}
              <form onSubmit={handleAdd}>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Status Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter status name"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2">
                      Lead Responses
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allResponses.map(resp => {
                        const isSelected = form.responses.includes(resp);
                        return (
                          <button
                            key={resp}
                            type="button"
                            onClick={() => toggleResponse(resp, setForm, form)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-all ${
                              isSelected
                                ? 'bg-[#1c355e] text-white border-[#1c355e]'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                            }`}
                          >
                            {resp}
                          </button>
                        );
                      })}
                    </div>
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
                    Save Lead Status
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* ================= EDIT SIDE DRAWER (SAME EXACT DESIGN, OPENED AT RIGHT SIDE) ================= */}
        {editId && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs">
            <div className="absolute inset-y-0 right-0 max-w-full flex">
              <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
                
                {/* Dark Blue Header */}
                <div className="bg-[#1c355e] text-white px-6 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold tracking-wide">
                      Edit Lead Status
                    </h3>
                    <p className="text-xs text-blue-200 font-normal mt-0.5">
                      Update lead status details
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
                <form id="edit-lead-status-form" onSubmit={saveEdit} className="p-6 space-y-5 overflow-y-auto flex-1">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Status Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter status name"
                      value={editForm.name}
                      onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#1c355e] focus:ring-1 focus:ring-[#1c355e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2">
                      Lead Responses
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allResponses.map(resp => {
                        const isSelected = editForm.responses.includes(resp);
                        return (
                          <button
                            key={resp}
                            type="button"
                            onClick={() => toggleResponse(resp, setEditForm, editForm)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-all ${
                              isSelected
                                ? 'bg-[#1c355e] text-white border-[#1c355e]'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                            }`}
                          >
                            {resp}
                          </button>
                        );
                      })}
                    </div>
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
                    form="edit-lead-status-form"
                    className="px-5 py-1.5 bg-[#1c355e] hover:bg-[#152a4a] text-white text-xs font-semibold rounded-md shadow-xs transition"
                  >
                    Update Status
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-5 py-3 font-semibold w-12">#</th>
                <th className="px-5 py-3 font-semibold w-32">Name</th>
                <th className="px-5 py-3 font-semibold">Lead Response</th>
                <th className="px-5 py-3 font-semibold w-24 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors align-top">
                  <td className="px-5 py-3 text-sm text-gray-500 font-medium">{index + 1}</td>
                  <td className="px-5 py-3 text-sm text-gray-800 font-medium">{row.name}</td>
                  <td className="px-5 py-3">
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-0.5">
                      {(row.responses || []).map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-5 py-3 text-sm text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => startEdit(row)} className="w-7 h-7 rounded flex items-center justify-center bg-green-500 hover:bg-green-600 transition-colors" title="Edit"><Pencil size={13} className="text-white" /></button>
                      <button onClick={() => handleDelete(row._id || row.id)} className="w-7 h-7 rounded flex items-center justify-center bg-red-500 hover:bg-red-600 transition-colors" title="Delete"><Trash2 size={13} className="text-white" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default LeadStatus;




