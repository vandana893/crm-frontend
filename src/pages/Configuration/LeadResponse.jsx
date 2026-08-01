import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

const responseForOptions = [
  'All',
  'Leads Section',
  'Account Section',
  'Fund Section',
  'Dealer Section',
];

const LeadResponse = ({ onBack }) => {
  const [rows, setRows]         = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState({ name: '', leadLimit: 0, responseFor: 'Leads Section' });
  const [editForm, setEditForm] = useState({ name: '', leadLimit: 0, responseFor: 'Leads Section' });

  useEffect(() => {
    fetchLeadResponses();
  }, []);

  const fetchLeadResponses = async () => {
    try {
      const res = await api.get('/api/configuration/lead-responses');
      setRows(res.data?.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch lead responses');
    }
  };

  /* ── Add ── */
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/configuration/lead-responses', form);
      setForm({ name: '', leadLimit: 0, responseFor: 'Leads Section' });
      setShowForm(false);
      toast.success('Lead response added!');
      fetchLeadResponses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to add lead response');
    }
  };

  /* ── Delete ── */
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/lead-responses/${id}`);
      toast.success('Response deleted!');
      fetchLeadResponses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete response');
    }
  };

  /* ── Edit ── */
  const startEdit = (row) => {
    setEditId(row._id || row.id);
    setEditForm({ name: row.name, leadLimit: row.leadLimit, responseFor: row.responseFor });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/configuration/lead-responses/${editId}`, editForm);
      setEditId(null);
      toast.success('Response updated!');
      fetchLeadResponses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update response');
    }
  };

  const cancelEdit = () => setEditId(null);

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">
      <div className="max-w-5xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">LEAD RESPONSE</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowForm(v => !v); setEditId(null); }}
              className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition"
              title="Add Response"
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

        {/* ================= ADD LEAD RESPONSE MODAL ================= */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={handleAdd}
              className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
            >
              {/* Modal Header */}
              <div className="bg-[#1f375b] px-5 py-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Add Lead Response
                  </h2>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Create a new lead response type
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-white hover:bg-white/20 p-1.5 rounded-full transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 grid grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Enter Name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* Lead Limit */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Lead Limit
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.leadLimit}
                    onChange={e => setForm(f => ({ ...f, leadLimit: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* Response For */}
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Response For
                  </label>
                  <select
                    value={form.responseFor}
                    onChange={e => setForm(f => ({ ...f, responseFor: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none bg-white"
                  >
                    {responseForOptions.map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t bg-gray-50 px-5 py-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= EDIT SIDE DRAWER CARD (Content-sized) ================= */}
        {editId && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/30 backdrop-blur-xs">
            <div className="absolute inset-y-0 right-0 max-w-full flex">
              <div className="w-auto min-w-[380px] max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
                
                {/* Side Header */}
                <div className="bg-[#1f375b] px-6 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Edit Lead Response
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Update response details
                    </p>
                  </div>
                  <button
                    onClick={cancelEdit}
                    className="text-white hover:bg-white/20 p-1.5 rounded-full transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Side Form Body */}
                <form id="edit-lead-response-form" onSubmit={saveEdit} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.name}
                      onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Lead Limit
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editForm.leadLimit}
                      onChange={e => setEditForm(f => ({ ...f, leadLimit: Number(e.target.value) }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Response For
                    </label>
                    <select
                      value={editForm.responseFor}
                      onChange={e => setEditForm(f => ({ ...f, responseFor: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none bg-white"
                    >
                      {responseForOptions.map(o => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </form>

                {/* Side Footer */}
                <div className="border-t bg-gray-50 px-6 py-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-100"
                  >
                    CLOSE
                  </button>
                  <button
                    type="submit"
                    form="edit-lead-response-form"
                    className="px-6 py-2 rounded bg-[#1f375b] text-white hover:bg-[#16304d] text-sm font-medium"
                  >
                    UPDATE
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
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold w-32">Lead Limit</th>
                <th className="px-5 py-3 font-semibold w-40">Response For</th>
                <th className="px-5 py-3 font-semibold w-24 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-2.5 text-sm text-gray-500 font-medium">{index + 1}</td>
                  <td className="px-5 py-2.5 text-sm text-gray-800">{row.name}</td>
                  <td className="px-5 py-2.5 text-sm text-gray-600">{row.leadLimit}</td>
                  <td className="px-5 py-2.5 text-sm text-gray-600">{row.responseFor}</td>
                  <td className="px-5 py-2.5 text-sm text-center">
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

export default LeadResponse;



