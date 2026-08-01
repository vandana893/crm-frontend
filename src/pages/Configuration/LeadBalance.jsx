import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Pencil, RefreshCw, Check, X } from 'lucide-react';
import api from '../../api';

const LeadBalance = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ allocated: 0, used: 0 });

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await api.get('/api/configuration/employees');
        if (res.data.success) {
          const formatted = (res.data.data || []).map(emp => ({
            id: emp._id,
            name: emp.username,
            profile: emp.profile || 'Employee',
            allocated: 0,
            used: 0,
            balance: 0
          }));
          setRows(formatted);
        }
      } catch (error) {
        toast.error('Failed to load lead balances');
      }
    };
    fetchEmployees();
  }, []);

  const startEdit = (row) => {
    setEditId(row.id);
    setEditForm({ allocated: row.allocated, used: row.used });
  };

  const saveEdit = (id) => {
    setRows(prev => prev.map(r => {
      if (r.id === id) {
        const bal = editForm.allocated - editForm.used;
        return { ...r, allocated: Number(editForm.allocated), used: Number(editForm.used), balance: bal };
      }
      return r;
    }));
    setEditId(null);
    toast.success('Lead balance updated!');
  };

  const handleReset = (id) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, allocated: 0, used: 0, balance: 0 } : r));
    toast.success('Balance reset to 0');
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">LEAD BALANCE</h2>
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
                <th className="px-4 py-3 font-semibold w-1/4">Employee Name</th>
                <th className="px-4 py-3 font-semibold w-1/6">Profile</th>
                <th className="px-4 py-3 font-semibold text-center">Allocated Leads</th>
                <th className="px-4 py-3 font-semibold text-center">Used Leads</th>
                <th className="px-4 py-3 font-semibold text-center">Remaining Balance</th>
                <th className="px-4 py-3 font-semibold text-center w-28">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors align-middle text-sm">
                  <td className="px-4 py-3 text-gray-500 font-medium text-center">{index + 1}</td>
                  <td className="px-4 py-3 text-gray-800 font-semibold">{row.name}</td>
                  <td className="px-4 py-3 text-gray-600">{row.profile}</td>
                  
                  {editId === row.id ? (
                    <>
                      <td className="px-4 py-2 text-center">
                        <input
                          type="number"
                          value={editForm.allocated}
                          onChange={e => setEditForm(f => ({ ...f, allocated: e.target.value }))}
                          className="border-b border-[#1f375b] focus:outline-none text-sm text-gray-800 text-center w-24 bg-transparent py-0.5"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <input
                          type="number"
                          value={editForm.used}
                          onChange={e => setEditForm(f => ({ ...f, used: e.target.value }))}
                          className="border-b border-[#1f375b] focus:outline-none text-sm text-gray-800 text-center w-24 bg-transparent py-0.5"
                        />
                      </td>
                      <td className="px-4 py-2 text-center font-bold text-gray-600">
                        {editForm.allocated - editForm.used}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => saveEdit(row.id)} className="text-green-500 hover:bg-green-50 p-1 rounded transition-colors" title="Save"><Check size={15} /></button>
                          <button onClick={() => setEditId(null)} className="text-gray-400 hover:bg-gray-100 p-1 rounded transition-colors" title="Cancel"><X size={15} /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-center text-gray-600">{row.allocated}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{row.used}</td>
                      <td className={`px-4 py-3 text-center font-bold ${row.balance < 50 ? 'text-red-500' : 'text-green-600'}`}>{row.balance}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button onClick={() => startEdit(row)} className="w-7 h-7 rounded flex items-center justify-center bg-green-500 hover:bg-green-600 transition-colors" title="Edit">
                            <Pencil size={13} className="text-white" />
                          </button>
                          <button onClick={() => handleReset(row.id)} className="w-7 h-7 rounded flex items-center justify-center bg-orange-400 hover:bg-orange-500 transition-colors" title="Reset Balance">
                            <RefreshCw size={13} className="text-white" />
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

export default LeadBalance;



