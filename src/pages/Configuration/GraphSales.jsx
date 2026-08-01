import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft, UserPlus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../api';

const defaultData = [
  { id: 1, title: 'Leads Distribution', profile: 'SBA', size: 'Large', type: 'Bar Chart' },
  { id: 2, title: 'Monthly Uploads Trend', profile: 'TL', size: 'Medium', type: 'Line Chart' },
  { id: 3, title: 'Employee Profile Breakdown', profile: 'Admin', size: 'Small', type: 'Pie Chart' }
];

// Fallback for PROFILES (will be overwritten by API)
const FALLBACK_PROFILES = ['Admin', 'SBA', 'ARM', 'TL'];
const SIZES = ['Small', 'Medium', 'Large'];
const TYPES = ['Bar Chart', 'Line Chart', 'Pie Chart'];

const GraphSales = ({ onBack }) => {
  const [rows, setRows] = useState([]);
  const [activeGraph, setActiveGraph] = useState('Analytical'); // Analytical, Slider, Single
  const [showAddPage, setShowAddPage] = useState(false);
  const [editRow, setEditRow] = useState(null);
  
  const [leadData, setLeadData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [profileData, setProfileData] = useState([]);
  const [profilesList, setProfilesList] = useState([]);

  useEffect(() => {
    const fetchGraphData = async () => {
      try {
        const [graphRes, profRes, configsRes] = await Promise.all([
          api.get('/api/configuration/graph-sales'),
          api.get('/api/configuration/profiles'),
          api.get('/api/configuration/graph-configs')
        ]);
        if (graphRes.data.success) {
          setLeadData(graphRes.data.data.leadData || []);
          setTrendData(graphRes.data.data.trendData || []);
          setProfileData(graphRes.data.data.profileData || []);
        }
        setProfilesList(profRes.data?.data?.map(p => p.name) || []);
        if (configsRes.data.success && configsRes.data.data) {
          setRows(configsRes.data.data);
        } else {
          setRows([]);
        }
      } catch (error) {
        console.error('Error fetching graph data', error);
        setRows([]); // Fallback on error
      }
    };
    fetchGraphData();
  }, []);

  const initialForm = {
    title: '',
    profile: '',
    size: '',
    type: ''
  };

  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Please enter Title');
      return;
    }
    try {
      const res = await api.post('/api/configuration/graph-configs', form);
      if (res.data.success) {
        setRows(prev => [...prev, res.data.data]); 
        setForm(initialForm);
        setShowAddPage(false);
        toast.success('Graph configuration saved!');
      }
    } catch (err) {
      toast.error('Failed to save config');
    }
  };

  const handleDelete = async (id) => {
    // If it's a default data row (id is number 1,2,3), just filter it locally as it's not in DB
    if (typeof id === 'number' && id <= 3) {
      setRows(prev => prev.filter(r => r.id !== id));
      toast.success('Configuration deleted!');
      return;
    }
    try {
      await api.delete(`/api/configuration/graph-configs/${id}`);
      setRows(prev => prev.filter(r => r.id !== id));
      toast.success('Configuration deleted!');
    } catch (err) {
      toast.error('Failed to delete config');
    }
  };

  const startEdit = (row) => {
    setEditRow(row);
    setEditForm({
      title: row.title || '',
      profile: row.profile || '',
      size: row.size || '',
      type: row.type || ''
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim()) {
      toast.error('Please enter Title');
      return;
    }
    if (typeof editRow.id === 'number' && editRow.id <= 3) {
      toast.error('Cannot edit default preview graphs. Add a new one!');
      return;
    }
    try {
      const res = await api.put(`/api/configuration/graph-configs/${editRow.id}`, editForm);
      if (res.data.success) {
        setRows(prev => prev.map(r => r.id === editRow.id ? res.data.data : r));
        setEditRow(null);
        toast.success('Graph configuration updated!');
      }
    } catch (err) {
      toast.error('Failed to update config');
    }
  };

  // FULL PAGE / MODAL ADD GRAPH VIEW (MATCHING SCREENSHOT)
  if (showAddPage) {
    return (
      <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">ADD GRAPH</h2>
            <button
              onClick={() => setShowAddPage(false)}
              className="w-9 h-9 bg-white border border-gray-300 text-gray-700 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all shadow-sm cursor-pointer"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>

          {/* Form Modal Box (As per Screenshot) */}
          <div className="flex justify-center py-6">
            <form onSubmit={handleAdd} className="bg-[#f3f4f6] border border-gray-200 rounded shadow-md w-full max-w-lg p-8 space-y-6">
              <h3 className="text-base font-semibold text-gray-700">Add Graph</h3>

              <div className="space-y-4">
                {/* Title */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label className="sm:w-1/3 text-xs font-semibold text-gray-600">Title</label>
                  <input
                    required
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Title"
                    className="sm:w-2/3 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-800 bg-transparent py-1 transition-colors"
                  />
                </div>

                {/* Profile */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label className="sm:w-1/3 text-xs font-semibold text-gray-600">Profile</label>
                  <select
                    required
                    value={form.profile}
                    onChange={e => setForm(f => ({ ...f, profile: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Select Profile</option>
                    {(profilesList.length > 0 ? profilesList : FALLBACK_PROFILES).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Size */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label className="sm:w-1/3 text-xs font-semibold text-gray-600">Size</label>
                  <select
                    required
                    value={form.size}
                    onChange={e => setForm(f => ({ ...f, size: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Size</option>
                    {SIZES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Type */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label className="sm:w-1/3 text-xs font-semibold text-gray-600">Type</label>
                  <select
                    required
                    value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="sm:w-2/3 border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1 cursor-pointer transition-colors"
                  >
                    <option value="">Select Type</option>
                    {TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  className="px-5 py-1.5 text-xs font-semibold uppercase tracking-wider bg-white border border-gray-400 text-gray-700 hover:bg-gray-100 rounded transition-colors cursor-pointer shadow-xs"
                >
                  SAVE
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPage(false)}
                  className="px-5 py-1.5 text-xs font-semibold uppercase tracking-wider bg-white border border-gray-400 text-gray-700 hover:bg-gray-100 rounded transition-colors cursor-pointer shadow-xs"
                >
                  CLOSE
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    );
  }

  // MAIN LIST & GRAPH VIEW
  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">GRAPH</h2>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setActiveGraph('Analytical'); toast.success('Analytical Graph Active'); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                activeGraph === 'Analytical' ? 'bg-[#15b2b2] text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Analytical
            </button>
            <button
              onClick={() => { setActiveGraph('Slider'); toast.success('Slider Graph Active'); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                activeGraph === 'Slider' ? 'bg-[#22c55e] text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Slider Graph
            </button>
            <button
              onClick={() => { setActiveGraph('Single'); toast.success('Single Graph Active'); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                activeGraph === 'Single' ? 'bg-[#15b2b2] text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Single Graph
            </button>

            <button
              onClick={() => { setShowAddPage(true); setEditRow(null); }}
              className="w-9 h-9 bg-[#1f375b] text-white rounded-full flex items-center justify-center hover:bg-[#162b47] transition-all shadow-sm cursor-pointer ml-1"
              title="Add Graph"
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

        {/* Table Config */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-[#1f375b] text-sm">
                <th className="px-4 py-3 font-semibold w-16 text-center">#</th>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Profile</th>
                <th className="px-4 py-3 font-semibold">Size</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const isActiveRow = (activeGraph === 'Analytical' && index === 0) || 
                                    (activeGraph === 'Slider' && index === 1) ||
                                    (activeGraph === 'Single' && index === 2);
                
                return (
                  <tr 
                    key={row.id} 
                    onClick={() => {
                      if (index === 0) setActiveGraph('Analytical');
                      if (index === 1) setActiveGraph('Slider');
                      if (index === 2) setActiveGraph('Single');
                    }}
                    className={`border-t border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer ${
                      isActiveRow ? 'bg-blue-50/70 hover:bg-blue-50' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-sm text-gray-500 font-medium text-center">{index + 1}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 font-semibold">{row.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{row.profile}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{row.size}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{row.type}</td>
                    <td className="px-4 py-3 text-center" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => startEdit(row)} 
                          className="w-7 h-7 rounded flex items-center justify-center bg-[#22c55e] hover:bg-[#16a34a] transition-colors cursor-pointer" 
                          title="Edit Config"
                        >
                          <Pencil size={13} className="text-white" />
                        </button>
                        <button 
                          onClick={() => handleDelete(row.id)} 
                          className="w-7 h-7 rounded flex items-center justify-center bg-[#ef4444] hover:bg-[#dc2626] transition-colors cursor-pointer" 
                          title="Delete Config"
                        >
                          <Trash2 size={13} className="text-white" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Dynamic Graph Visualizers */}
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm p-6 w-full space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-[#1f375b] text-sm uppercase">
              {activeGraph === 'Analytical' && 'Analytical: Leads Distribution by Source'}
              {activeGraph === 'Slider' && 'Slider: Monthly Leads Upload Trend'}
              {activeGraph === 'Single' && 'Single: Employee Breakdown by Profile'}
            </h3>
            <span className="text-xs text-gray-400 font-medium">Click buttons or table rows to switch</span>
          </div>

          <div className="flex justify-center items-center py-6 min-h-[300px] bg-gray-50/50 rounded-sm">
            {activeGraph === 'Analytical' && (
              <div className="w-full max-w-2xl space-y-4">
                <div className="flex flex-col gap-3">
                  {(() => {
                    const dataMax = Math.max(...leadData.map(item => item.count !== undefined ? item.count : (item.value || 0)));
                    const maxVal = dataMax > 0 ? dataMax * 1.1 : 50000; // Add 10% headroom

                    return leadData.map((item, idx) => {
                      const val = item.count !== undefined ? item.count : item.value;
                      const percent = (val / maxVal) * 100;
                      return (
                        <div key={idx} className="flex items-center gap-4 text-xs font-semibold">
                          <span className="w-24 text-gray-600 text-right truncate" title={item.name}>{item.name}</span>
                          <div className="flex-1 bg-gray-200 rounded-sm h-6 overflow-hidden relative shadow-inner">
                            <div 
                              style={{ width: `${percent}%`, backgroundColor: item.color }}
                              className="h-full transition-all duration-1000 ease-out hover:brightness-110 flex items-center pl-2 text-[10px] text-white"
                            >
                              {percent > 15 && (val || 0).toLocaleString()}
                            </div>
                          </div>
                          {percent <= 15 && <span className="w-16 text-gray-700">{(val || 0).toLocaleString()}</span>}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {activeGraph === 'Slider' && (
              <div className="w-full max-w-2xl flex flex-col items-center">
                <svg className="w-full h-64 overflow-visible" viewBox="0 0 600 200">
                  {[0, 50, 100, 150, 200].map((y, i) => (
                    <line key={i} x1="40" y1={y} x2="580" y2={y} stroke="#f0f0f0" strokeWidth="1" />
                  ))}
                  <line x1="40" y1="200" x2="580" y2="200" stroke="#cccccc" strokeWidth="1.5" />
                  <line x1="40" y1="0" x2="40" y2="200" stroke="#cccccc" strokeWidth="1.5" />

                  {(() => {
                    const width = 540;
                    const height = 200;
                    const dataMax = Math.max(...trendData.map(d => d.count !== undefined ? d.count : (d.value || 0)));
                    const maxVal = dataMax > 0 ? dataMax * 1.2 : 50000;
                    const points = trendData.map((d, index) => {
                      const val = d.count !== undefined ? d.count : d.value;
                      const x = 40 + (index * (width / (trendData.length - 1)));
                      const y = height - ((val || 0) / maxVal) * height;
                      return { x, y, value: val || 0, month: d.month };
                    });
                    
                    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                    const areaD = `${pathD} L ${points[points.length - 1].x} 200 L 40 200 Z`;

                    return (
                      <>
                        <path d={areaD} fill="url(#areaGrad)" opacity="0.15" />
                        <path d={pathD} fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                        {points.map((p, i) => (
                          <g key={i} className="group cursor-pointer">
                            <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#22c55e" strokeWidth="2.5" className="hover:r-7 transition-all" />
                            <text x={p.x} y={p.y - 12} textAnchor="middle" className="text-[10px] font-bold fill-gray-700 hidden group-hover:block bg-white px-1">
                              {p.value.toLocaleString()}
                            </text>
                            <text x={p.x} y="215" textAnchor="middle" className="text-[10px] font-semibold fill-gray-500">
                              {p.month}
                            </text>
                          </g>
                        ))}

                        <defs>
                          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#22c55e" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                      </>
                    );
                  })()}
                </svg>
              </div>
            )}

            {activeGraph === 'Single' && (
              <div className="w-full max-w-md flex flex-col sm:flex-row items-center justify-center gap-8">
                <svg className="w-48 h-48 rounded-full shadow-sm" viewBox="0 0 100 100">
                  {(() => {
                    const total = profileData.reduce((acc, d) => acc + d.count, 0);
                    let accumulatedPercent = 0;
                    
                    return profileData.map((item, idx) => {
                      const percent = item.count / total;
                      const strokeDasharray = `${percent * 157.08} 157.08`;
                      const strokeDashoffset = -accumulatedPercent * 157.08;
                      accumulatedPercent += percent;

                      return (
                        <circle
                          key={idx}
                          cx="50"
                          cy="50"
                          r="25"
                          fill="transparent"
                          stroke={item.color}
                          strokeWidth="50"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          transform="rotate(-90 50 50)"
                          className="hover:opacity-80 transition-opacity cursor-pointer"
                          title={`${item.name}: ${item.count}`}
                        />
                      );
                    });
                  })()}
                </svg>

                <div className="flex flex-col gap-2.5 text-xs font-semibold text-gray-700">
                  {profileData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm" style={{ backgroundColor: item.color }}></span>
                      <span>{item.name} ({item.count} Employees)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* EDIT GRAPH SIDE CARD / OVERLAY DRAWER */}
      {editRow && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-xs z-50 flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
            
            {/* Drawer Header */}
            <div>
              <div className="bg-[#1f375b] text-white px-5 py-3 flex items-center justify-between">
                <h3 className="font-semibold text-sm uppercase tracking-wider">EDIT GRAPH CONFIG</h3>
                <button 
                  onClick={() => setEditRow(null)}
                  className="text-white/80 hover:text-white p-1 rounded transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Form Fields */}
              <form id="edit-graph-form" onSubmit={handleSaveEdit} className="p-6 space-y-5">
                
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

                {/* Profile */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Profile*</label>
                  <select
                    required
                    value={editForm.profile}
                    onChange={e => setEditForm(f => ({ ...f, profile: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Profile</option>
                    {(profilesList.length > 0 ? profilesList : FALLBACK_PROFILES).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Size */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Size*</label>
                  <select
                    required
                    value={editForm.size}
                    onChange={e => setEditForm(f => ({ ...f, size: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Size</option>
                    {SIZES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Type */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-600">Type*</label>
                  <select
                    required
                    value={editForm.type}
                    onChange={e => setEditForm(f => ({ ...f, type: e.target.value }))}
                    className="border-b border-gray-300 focus:border-[#1f375b] focus:outline-none text-sm text-gray-700 bg-transparent py-1.5 cursor-pointer transition-colors"
                  >
                    <option value="">Select Type</option>
                    {TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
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
                form="edit-graph-form"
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

export default GraphSales;




