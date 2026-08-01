import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, Check, X } from 'lucide-react';
import api from '../../api';

const availableResponses = ['Call Back', 'Intrested', 'Busy', 'Not Reachable', 'Followup'];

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

const LeadRecycle = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchLeadRecycle = async () => {
    try {
      const res = await api.get('/api/configuration/lead-recycle');
      setRows(res.data?.data || []);
    } catch (error) {
      toast.error('Failed to fetch lead recycle config');
    }
  };

  useEffect(() => {
    fetchLeadRecycle();
  }, []);

  const initialForm = {
    recycleDays: '',
    fromSource: 'All Source',
    toSource: 'Same Source',
    fromResponses: [],
    leadType: 'Old Leads',
    operation: 'Unallot',
    delStory: true,
    delComment: true,
    status: true
  };

  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/configuration/lead-recycle', {
        ...form,
        recycleDays: form.recycleDays ? `${form.recycleDays} Days` : '0 Days'
      });
      setForm(initialForm);
      setShowForm(false);
      toast.success('Lead Recycle added!');
      fetchLeadRecycle();
    } catch (error) {
      toast.error('Failed to add lead recycle');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/lead-recycle/${id}`);
      toast.success('Recycle rule deleted!');
      fetchLeadRecycle();
    } catch (error) {
      toast.error('Failed to delete recycle rule');
    }
  };

  const startEdit = (row) => {
    setEditId(row._id || row.id);
    setEditForm({ ...row, fromResponses: row.fromResponses ? [...row.fromResponses] : [] });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/configuration/lead-recycle/${editId}`, editForm);
      setEditId(null);
      toast.success('Rule updated!');
      fetchLeadRecycle();
    } catch (error) {
      toast.error('Failed to update rule');
    }
  };

  const cancelEdit = () => setEditId(null);

  const toggleResponse = (resp, formSetter, currentForm) => {
    const has = currentForm.fromResponses.includes(resp);
    formSetter({
      ...currentForm,
      fromResponses: has
        ? currentForm.fromResponses.filter(r => r !== resp)
        : [...currentForm.fromResponses, resp]
    });
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">LEAD RECYCLE</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowForm(v => !v); setEditId(null); }}
              className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition"
              title="Add Rule"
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

        {/* ================= ADD LEAD RECYCLE MODAL ================= */}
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
                    Add Lead Recycle
                  </h2>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Configure lead recycling rules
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
              <div className="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
                {/* Recycle Days */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    Recycle Days
                  </label>
                  <input
                    type="number"
                    placeholder="days"
                    value={form.recycleDays}
                    onChange={e => setForm(f => ({ ...f, recycleDays: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* From Source */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    From Source
                  </label>
                  <input
                    type="text"
                    value={form.fromSource}
                    onChange={e => setForm(f => ({ ...f, fromSource: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* To Source */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    To Source
                  </label>
                  <input
                    type="text"
                    value={form.toSource}
                    onChange={e => setForm(f => ({ ...f, toSource: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* From Response */}
                <div className="grid grid-cols-[130px_1fr] items-start gap-3">
                  <label className="text-xs font-medium text-gray-600 mt-1">
                    From Response
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {availableResponses.map(resp => (
                      <button
                        key={resp}
                        type="button"
                        onClick={() => toggleResponse(resp, setForm, form)}
                        className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                          form.fromResponses.includes(resp)
                            ? 'bg-[#1f375b] text-white border-[#1f375b]'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-[#1f375b]'
                        }`}
                      >
                        {resp}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lead Type */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    Lead Type
                  </label>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="leadType"
                        value="New Leads"
                        checked={form.leadType === 'New Leads'}
                        onChange={e => setForm(f => ({ ...f, leadType: e.target.value }))}
                        className="text-[#1f375b] focus:ring-[#1f375b]"
                      />
                      New Leads
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="leadType"
                        value="Old Leads"
                        checked={form.leadType === 'Old Leads'}
                        onChange={e => setForm(f => ({ ...f, leadType: e.target.value }))}
                        className="text-[#1f375b] focus:ring-[#1f375b]"
                      />
                      Old Leads
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="leadType"
                        value="Disposed Leads"
                        checked={form.leadType === 'Disposed Leads'}
                        onChange={e => setForm(f => ({ ...f, leadType: e.target.value }))}
                        className="text-[#1f375b] focus:ring-[#1f375b]"
                      />
                      Disposed Leads
                    </label>
                  </div>
                </div>

                {/* Operation */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    Operation
                  </label>
                  <div className="flex items-center gap-4 text-xs text-gray-700">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="operation"
                        value="Unallot"
                        checked={form.operation === 'Unallot'}
                        onChange={e => setForm(f => ({ ...f, operation: e.target.value }))}
                        className="text-[#1f375b] focus:ring-[#1f375b]"
                      />
                      Unallot
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="operation"
                        value="Dispose"
                        checked={form.operation === 'Dispose'}
                        onChange={e => setForm(f => ({ ...f, operation: e.target.value }))}
                        className="text-[#1f375b] focus:ring-[#1f375b]"
                      />
                      Dispose
                    </label>
                  </div>
                </div>

                {/* Del Story */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    Del Story
                  </label>
                  <ToggleSwitch
                    checked={form.delStory}
                    onChange={() => setForm(f => ({ ...f, delStory: !f.delStory }))}
                  />
                </div>

                {/* Del Comment */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    Del Comment
                  </label>
                  <ToggleSwitch
                    checked={form.delComment}
                    onChange={() => setForm(f => ({ ...f, delComment: !f.delComment }))}
                  />
                </div>

                {/* Status */}
                <div className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <label className="text-xs font-medium text-gray-600">
                    Status
                  </label>
                  <ToggleSwitch
                    checked={form.status}
                    onChange={() => setForm(f => ({ ...f, status: !f.status }))}
                  />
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

        {/* ================= EDIT SIDE-OVER DRAWER (SLIDES FROM RIGHT) ================= */}
        {editId !== null && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
            <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
              
              {/* Panel Header */}
              <div className="bg-[#1f375b] px-5 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white tracking-wide">
                    Edit Recycle Rule
                  </h3>
                  <p className="text-xs text-blue-100/80 mt-0.5">
                    Modify recycle configurations
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Panel Form Body */}
              <form id="edit-recycle-form" onSubmit={saveEdit} className="p-5 space-y-4 text-xs text-gray-700 overflow-y-auto flex-1">
                
                {/* Recycle Days */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">Recycle Days</label>
                  <input
                    type="text"
                    value={editForm.recycleDays}
                    onChange={e => setEditForm(f => ({ ...f, recycleDays: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* From Source */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">From Source</label>
                  <input
                    type="text"
                    value={editForm.fromSource}
                    onChange={e => setEditForm(f => ({ ...f, fromSource: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* To Source */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">To Source</label>
                  <input
                    type="text"
                    value={editForm.toSource}
                    onChange={e => setEditForm(f => ({ ...f, toSource: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                {/* From Response */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">From Response</label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {availableResponses.map(resp => (
                      <button
                        key={resp}
                        type="button"
                        onClick={() => toggleResponse(resp, setEditForm, editForm)}
                        className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                          editForm.fromResponses.includes(resp)
                            ? 'bg-[#1f375b] text-white border-[#1f375b]'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-[#1f375b]'
                        }`}
                      >
                        {resp}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lead Type */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">Lead Type</label>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-gray-700">
                    {['New Leads', 'Old Leads', 'Disposed Leads'].map((lt) => (
                      <label key={lt} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="editLeadType"
                          value={lt}
                          checked={editForm.leadType === lt}
                          onChange={e => setEditForm(f => ({ ...f, leadType: e.target.value }))}
                          className="text-[#1f375b] focus:ring-[#1f375b]"
                        />
                        {lt}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Operation */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600">Operation</label>
                  <div className="flex items-center gap-4 pt-1 text-xs text-gray-700">
                    {['Unallot', 'Dispose'].map((op) => (
                      <label key={op} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="editOperation"
                          value={op}
                          checked={editForm.operation === op}
                          onChange={e => setEditForm(f => ({ ...f, operation: e.target.value }))}
                          className="text-[#1f375b] focus:ring-[#1f375b]"
                        />
                        {op}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Switches */}
                <div className="pt-2 space-y-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-600">Del Story</label>
                    <ToggleSwitch
                      checked={editForm.delStory}
                      onChange={() => setEditForm(f => ({ ...f, delStory: !f.delStory }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-600">Del Comment</label>
                    <ToggleSwitch
                      checked={editForm.delComment}
                      onChange={() => setEditForm(f => ({ ...f, delComment: !f.delComment }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-600">Status</label>
                    <ToggleSwitch
                      checked={editForm.status}
                      onChange={() => setEditForm(f => ({ ...f, status: !f.status }))}
                    />
                  </div>
                </div>

              </form>

              {/* Panel Footer */}
              <div className="border-t bg-gray-50 px-5 py-3.5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="edit-recycle-form"
                  className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium transition"
                >
                  Update Changes
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-4 py-3 font-semibold w-12 text-center">#</th>
                <th className="px-4 py-3 font-semibold">Recycle Days</th>
                <th className="px-4 py-3 font-semibold">From Source</th>
                <th className="px-4 py-3 font-semibold">To Source</th>
                <th className="px-4 py-3 font-semibold w-56">From Response</th>
                <th className="px-4 py-3 font-semibold">Lead Type</th>
                <th className="px-4 py-3 font-semibold">Operation</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Del Story</th>
                <th className="px-4 py-3 font-semibold text-center w-28">Del Comment</th>
                <th className="px-4 py-3 font-semibold text-center w-20">Status</th>
                <th className="px-4 py-3 font-semibold text-center w-20">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors align-middle">
                  <td className="px-4 py-3 text-sm text-gray-500 font-medium text-center">{index + 1}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.recycleDays}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.fromSource}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.toSource}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-wrap gap-1.5">
                      {row.fromResponses && row.fromResponses.map((r, i) => (
                        <span key={i} className="bg-[#15b2b2] text-white px-2 py-0.5 text-xs rounded-sm whitespace-nowrap">
                          {r}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.leadType}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{row.operation}</td>
                  <td className="px-4 py-3 text-center">
                    <ToggleSwitch 
                      checked={row.delStory} 
                      onChange={async () => {
                        try {
                          await api.put(`/api/configuration/lead-recycle/${row._id || row.id}`, { ...row, delStory: !row.delStory });
                          toast.success('Del Story toggled!');
                          fetchLeadRecycle();
                        } catch (error) {
                          toast.error('Failed to toggle Del Story');
                        }
                      }} 
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <ToggleSwitch 
                      checked={row.delComment} 
                      onChange={async () => {
                        try {
                          await api.put(`/api/configuration/lead-recycle/${row._id || row.id}`, { ...row, delComment: !row.delComment });
                          toast.success('Del Comment toggled!');
                          fetchLeadRecycle();
                        } catch (error) {
                          toast.error('Failed to toggle Del Comment');
                        }
                      }} 
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <ToggleSwitch 
                      checked={row.status} 
                      onChange={async () => {
                        try {
                          await api.put(`/api/configuration/lead-recycle/${row._id || row.id}`, { ...row, status: !row.status });
                          toast.success('Status toggled!');
                          fetchLeadRecycle();
                        } catch (error) {
                          toast.error('Failed to toggle Status');
                        }
                      }} 
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => startEdit(row)} className="w-7 h-7 rounded flex items-center justify-center bg-green-500 hover:bg-green-600 transition-colors" title="Edit">
                        <Pencil size={13} className="text-white" />
                      </button>
                      <button onClick={() => handleDelete(row._id || row.id)} className="w-7 h-7 rounded flex items-center justify-center bg-red-500 hover:bg-red-600 transition-colors" title="Delete">
                        <Trash2 size={13} className="text-white" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan="11" className="px-4 py-12 text-center text-gray-400 text-sm">
                    No recycle rules found. Click the + icon to add one.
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

export default LeadRecycle;



