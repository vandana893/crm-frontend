import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, Check, X } from 'lucide-react';
import api from '../../api';

const HotLead = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ status: '' });

  const loadLeads = async () => {
    try {
      const response = await api.get('/api/leads?type=Hot');
      setRows(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load hot leads');
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const startEdit = (row) => {
    setEditId(row._id || row.id);
    setEditForm({ status: row.status });
  };

  const saveEdit = async (id) => {
    try {
      await api.put(`/api/leads/${id}`, { status: editForm.status });
      setEditId(null);
      toast.success('Hot lead status updated!');
      loadLeads();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update lead');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/leads/${id}`);
      toast.success('Lead removed from Hot list');
      loadLeads();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete lead');
    }
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">HOT LEADS</h2>
          <button
            onClick={onBack}
            className="p-1 hover:bg-gray-200 rounded transition-colors focus:outline-none"
            title="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600 hover:text-[#1f375b]" />
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-4 py-3 font-semibold w-16 text-center">#</th>
                <th className="px-4 py-3 font-semibold w-1/4">Lead Name</th>
                <th className="px-4 py-3 font-semibold w-1/5">Phone</th>
                <th className="px-4 py-3 font-semibold w-1/5">Source</th>
                <th className="px-4 py-3 font-semibold w-1/6">Profile</th>
                <th className="px-4 py-3 font-semibold text-center w-32">Status</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors align-middle text-sm">
                  <td className="px-4 py-3 text-gray-500 font-medium text-center">{index + 1}</td>
                  <td className="px-4 py-3 text-gray-800 font-semibold">{row.name}</td>
                  <td className="px-4 py-3 text-gray-600">{row.phone}</td>
                  <td className="px-4 py-3 text-gray-600">{row.source}</td>
                  <td className="px-4 py-3 text-gray-600">{row.profile}</td>
                  
                  {editId === (row._id || row.id) ? (
                    <>
                      <td className="px-4 py-2 text-center">
                        <select
                          value={editForm.status}
                          onChange={e => setEditForm({ status: e.target.value })}
                          className="border-b border-[#1f375b] focus:outline-none text-sm text-gray-800 bg-transparent py-0.5"
                        >
                          <option value="Contacted">Contacted</option>
                          <option value="Interested">Interested</option>
                          <option value="Call Back">Call Back</option>
                        </select>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => saveEdit(row._id || row.id)} className="text-green-500 hover:bg-green-50 p-1 rounded transition-colors" title="Save"><Check size={15} /></button>
                          <button onClick={() => setEditId(null)} className="text-gray-400 hover:bg-gray-100 p-1 rounded transition-colors" title="Cancel"><X size={15} /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-center">
                        <span className="bg-red-50 text-red-500 px-2 py-0.5 text-xs font-semibold rounded-sm">
                          {row.status}
                        </span>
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
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default HotLead;



