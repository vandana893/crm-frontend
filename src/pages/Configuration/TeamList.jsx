import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

const PROFILES = ['Admin', 'SBA', 'ARM', 'TL'];

const SAMPLE_MEMBERS = [
  'Vishal Dubey (TL)',
  'Bhagyashree (SBA)',
  'Bhoomi jaiswal (SBA)',
  'Prachi Rai (SBA)',
  'Amann sen (SBA)',
  'Komica gurav (TL)'
];

const TeamList = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [showAddPage, setShowAddPage] = useState(false);
  
  // Side Card Edit State
  const [editRow, setEditRow] = useState(null);

  const fetchTeams = async () => {
    try {
      const res = await api.get('/api/configuration/teams');
      setRows(res.data?.data || []);
    } catch (error) {
      toast.error('Failed to fetch teams');
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  // Add Form State
  const initialForm = {
    title: '',
    leaderProfile: '',
    leader: '',
    teammateProfile: '',
    dealer: ''
  };

  const [form, setForm] = useState(initialForm);

  // Edit Form State for Side Card
  const [editForm, setEditForm] = useState({
    title: '',
    leaderProfile: '',
    leader: '',
    teammateProfile: '',
    dealer: ''
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Please enter Title');
      return;
    }

    const newTeam = {
      name: form.title.trim(),
      title: form.title.trim(),
      leaderProfile: form.leaderProfile,
      leader: form.leader || 'No Leader Assigned',
      teammateProfile: form.teammateProfile,
      teammates: [
        {
          role: form.teammateProfile || 'SBA',
          names: form.teammateProfile ? ['Sample Teammate'] : []
        }
      ],
      dealer: form.dealer,
      dealers: form.dealer ? [form.dealer] : []
    };

    try {
      await api.post('/api/configuration/teams', newTeam);
      setForm(initialForm);
      setShowAddPage(false);
      toast.success('Team created successfully!');
      fetchTeams();
    } catch (error) {
      toast.error('Failed to create team');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/configuration/teams/${id}`);
      toast.success('Team deleted!');
      fetchTeams();
    } catch (error) {
      toast.error('Failed to delete team');
    }
  };

  // Open Edit Side Card
  const startEdit = (row) => {
    setEditRow(row);
    setEditForm({
      title: row.title || '',
      leaderProfile: row.leaderProfile || 'TL',
      leader: row.leader || '',
      teammateProfile: row.teammateProfile || 'SBA',
      dealer: row.dealer || (row.dealers?.[0] || '')
    });
  };

  // Save Edit Side Card
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim()) {
      toast.error('Please enter Title');
      return;
    }

    const updatedRow = {
      ...editRow,
      title: editForm.title.trim(),
      leaderProfile: editForm.leaderProfile,
      leader: editForm.leader,
      teammateProfile: editForm.teammateProfile,
      teammates: [
        {
          role: editForm.teammateProfile || 'SBA',
          names: editRow.teammates?.[0]?.names || ['Sample Teammate']
        }
      ],
      dealer: editForm.dealer,
      dealers: editForm.dealer ? [editForm.dealer] : editRow.dealers
    };

    try {
      await api.put(`/api/configuration/teams/${editRow._id || editRow.id}`, updatedRow);
      setEditRow(null);
      toast.success('Team updated successfully!');
      fetchTeams();
    } catch (error) {
      toast.error('Failed to update team');
    }
  };

  // RENDER ADD TEAM PAGE
  if (showAddPage) {
    return (
      <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">ADD TEAM</h2>
            <button
              onClick={() => setShowAddPage(false)}
              className="w-9 h-9 bg-white border border-gray-300 text-gray-700 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm cursor-pointer"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>

          {/* Form Container */}
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
              <div className="bg-[#1f375b] text-white px-4 py-2.5 font-bold text-sm tracking-wide">
                Team
              </div>

              <div className="p-8 space-y-5 max-w-4xl">
                
                {/* Title Input */}
                <div className="flex flex-col sm:flex-row sm:items-center py-1 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-600">Title*</span>
                  <input
                    required
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-200 focus:border-[#1f375b] focus:outline-none text-sm text-gray-800 bg-transparent py-1 transition-colors"
                  />
                </div>

                {/* Leader Profile Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center py-1 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-600">Leader Profile*</span>
                  <select
                    required
                    value={form.leaderProfile}
                    onChange={e => setForm(f => ({ ...f, leaderProfile: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-200 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Select Profile</option>
                    {PROFILES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Leader Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center py-1 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-600">Leader*</span>
                  <select
                    required
                    value={form.leader}
                    onChange={e => setForm(f => ({ ...f, leader: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-200 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Select Leader</option>
                    {SAMPLE_MEMBERS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                {/* Teammate Profile Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center py-1 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-600">Teammate Profile*</span>
                  <select
                    required
                    value={form.teammateProfile}
                    onChange={e => setForm(f => ({ ...f, teammateProfile: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-200 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Select Profile</option>
                    {PROFILES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Dealer Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center py-1 gap-2">
                  <span className="sm:w-1/3 text-xs font-semibold text-gray-600">Dealer</span>
                  <select
                    value={form.dealer}
                    onChange={e => setForm(f => ({ ...f, dealer: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-200 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Select Dealer</option>
                    {SAMPLE_MEMBERS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="bg-[#22c55e] hover:bg-[#16a34a] text-white px-8 py-2 rounded font-medium text-sm transition-colors shadow-sm cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>

        </div>
      </div>
    );
  }

  // MAIN TEAM LIST VIEW
  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">TEAM</h2>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowAddPage(true); setEditRow(null); }}
              className="w-9 h-9 bg-[#1f375b] text-white rounded-full flex items-center justify-center hover:bg-[#162b47] transition-all shadow-sm cursor-pointer"
              title="Add Team"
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

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-4 py-3 font-semibold w-16 text-center">#</th>
                <th className="px-4 py-3 font-semibold w-1/5">Title</th>
                <th className="px-4 py-3 font-semibold w-1/5">Leader</th>
                <th className="px-4 py-3 font-semibold w-1/4">Teammates</th>
                <th className="px-4 py-3 font-semibold w-1/4">Dealer</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id || row.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors align-top">
                  <td className="px-4 py-4 text-sm text-gray-500 font-medium text-center">{index + 1}</td>
                  <td className="px-4 py-4 text-sm text-gray-800 font-medium">{row.title}</td>
                  <td className="px-4 py-4 text-sm text-gray-600">{row.leader}</td>
                  
                  {/* Teammates List */}
                  <td className="px-4 py-4 text-sm text-gray-600">
                    <ul className="space-y-1">
                      {(row.teammates || []).map((group, gIdx) => (
                        <li key={gIdx}>
                          <div className="flex items-center gap-1.5 font-medium mb-0.5">
                            <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                            {group.role}
                          </div>
                          <ul className="pl-5 space-y-0.5">
                            {(group.names || []).map((name, nIdx) => (
                              <li key={nIdx} className="text-gray-500 text-xs flex items-center gap-1.5">
                                <span className="w-1 h-1 bg-gray-400 rotate-45"></span>
                                {name}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </td>

                  {/* Dealers List */}
                  <td className="px-4 py-4 text-sm text-gray-600">
                    <ul className="space-y-0.5">
                      {(row.dealers || []).map((dealer, dIdx) => (
                        <li key={dIdx} className="flex items-center gap-1.5 text-gray-500 text-sm">
                          <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                          {dealer}
                        </li>
                      ))}
                    </ul>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 mt-1">
                      <button 
                        onClick={() => startEdit(row)} 
                        className="w-7 h-7 rounded flex items-center justify-center bg-[#22c55e] hover:bg-[#16a34a] transition-colors cursor-pointer" 
                        title="Edit Team"
                      >
                        <Pencil size={13} className="text-white" />
                      </button>
                      <button 
                        onClick={() => handleDelete(row._id || row.id)} 
                        className="w-7 h-7 rounded flex items-center justify-center bg-[#ef4444] hover:bg-[#dc2626] transition-colors cursor-pointer" 
                        title="Delete Team"
                      >
                        <Trash2 size={13} className="text-white" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-gray-400 text-sm">
                    No teams found. Click the + icon to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* EDIT SIDE CARD / OVERLAY DRAWER */}
      {editRow && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-xs z-50 flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
            
            {/* Drawer Header */}
            <div>
              <div className="bg-[#1f375b] text-white px-5 py-3 flex items-center justify-between">
                <h3 className="font-semibold text-sm uppercase tracking-wider">EDIT TEAM</h3>
                <button 
                  onClick={() => setEditRow(null)}
                  className="text-white/80 hover:text-white p-1 rounded transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Form Fields */}
              <form id="edit-team-form" onSubmit={handleSaveEdit} className="p-6 space-y-5">
                
                {/* Title */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Title*</label>
                  <input
                    required
                    value={editForm.title}
                    onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-800 bg-transparent py-1.5 transition-colors"
                  />
                </div>

                {/* Leader Profile */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Leader Profile*</label>
                  <select
                    required
                    value={editForm.leaderProfile}
                    onChange={e => setEditForm(f => ({ ...f, leaderProfile: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Profile</option>
                    {PROFILES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Leader */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Leader*</label>
                  <select
                    required
                    value={editForm.leader}
                    onChange={e => setEditForm(f => ({ ...f, leader: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Leader</option>
                    {SAMPLE_MEMBERS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                {/* Teammate Profile */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Teammate Profile*</label>
                  <select
                    required
                    value={editForm.teammateProfile}
                    onChange={e => setEditForm(f => ({ ...f, teammateProfile: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Profile</option>
                    {PROFILES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Dealer */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Dealer</label>
                  <select
                    value={editForm.dealer}
                    onChange={e => setEditForm(f => ({ ...f, dealer: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Dealer</option>
                    {SAMPLE_MEMBERS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

              </form>
            </div>

            {/* Drawer Actions Footer */}
            <div className="p-5 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50">
              <button
                type="button"
                onClick={() => setEditRow(null)}
                className="px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-team-form"
                className="px-6 py-2 text-sm font-medium bg-[#22c55e] hover:bg-[#16a34a] text-white rounded transition-colors shadow-sm cursor-pointer"
              >
                Update
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default TeamList;




