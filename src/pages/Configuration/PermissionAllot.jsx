import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import api from '../../api';

const initialPermissions = {
  Admin: [
    { module: 'Configuration', subModule: 'Company Details', view: true, add: true, edit: true, delete: true },
    { module: 'Configuration', subModule: 'Broker List', view: true, add: true, edit: true, delete: true },
    { module: 'Configuration', subModule: 'Template List', view: true, add: true, edit: true, delete: true },
    { module: 'Leads', subModule: 'Lead Response', view: true, add: true, edit: true, delete: true },
    { module: 'Leads', subModule: 'Lead Status', view: true, add: true, edit: true, delete: true },
    { module: 'Leads', subModule: 'Lead Source', view: true, add: true, edit: true, delete: true },
    { module: 'Leads', subModule: 'Lead Upload', view: true, add: true, edit: true, delete: true },
    { module: 'Employee', subModule: 'Employee List', view: true, add: true, edit: true, delete: true },
    { module: 'Employee', subModule: 'Permissions Allotment', view: true, add: true, edit: true, delete: true }
  ],
  SBA: [
    { module: 'Configuration', subModule: 'Company Details', view: true, add: false, edit: false, delete: false },
    { module: 'Configuration', subModule: 'Broker List', view: true, add: false, edit: false, delete: false },
    { module: 'Configuration', subModule: 'Template List', view: true, add: false, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Response', view: true, add: true, edit: true, delete: false },
    { module: 'Leads', subModule: 'Lead Status', view: true, add: false, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Source', view: true, add: true, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Upload', view: true, add: true, edit: true, delete: false },
    { module: 'Employee', subModule: 'Employee List', view: true, add: false, edit: false, delete: false },
    { module: 'Employee', subModule: 'Permissions Allotment', view: false, add: false, edit: false, delete: false }
  ],
  ARM: [
    { module: 'Configuration', subModule: 'Company Details', view: false, add: false, edit: false, delete: false },
    { module: 'Configuration', subModule: 'Broker List', view: false, add: false, edit: false, delete: false },
    { module: 'Configuration', subModule: 'Template List', view: true, add: false, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Response', view: true, add: false, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Status', view: true, add: false, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Source', view: true, add: false, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Upload', view: false, add: false, edit: false, delete: false },
    { module: 'Employee', subModule: 'Employee List', view: true, add: false, edit: false, delete: false },
    { module: 'Employee', subModule: 'Permissions Allotment', view: false, add: false, edit: false, delete: false }
  ],
  TL: [
    { module: 'Configuration', subModule: 'Company Details', view: true, add: false, edit: false, delete: false },
    { module: 'Configuration', subModule: 'Broker List', view: true, add: true, edit: false, delete: false },
    { module: 'Configuration', subModule: 'Template List', view: true, add: true, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Response', view: true, add: true, edit: true, delete: false },
    { module: 'Leads', subModule: 'Lead Status', view: true, add: true, edit: false, delete: false },
    { module: 'Leads', subModule: 'Lead Source', view: true, add: true, edit: true, delete: false },
    { module: 'Leads', subModule: 'Lead Upload', view: true, add: true, edit: true, delete: false },
    { module: 'Employee', subModule: 'Employee List', view: true, add: true, edit: true, delete: false },
    { module: 'Employee', subModule: 'Permissions Allotment', view: false, add: false, edit: false, delete: false }
  ]
};

const PermissionAllot = ({ onBack }) => {
  const [selectedProfile, setSelectedProfile] = useState('');
  const [permissions, setPermissions] = useState(initialPermissions);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const res = await api.get('/api/configuration/permissions');
        if (res.data && Object.keys(res.data).length > 0) {
          setPermissions(res.data?.data || {});
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchPermissions();
  }, []);

  const handleCheckboxChange = (moduleIndex, field) => {
    if (!selectedProfile) return;
    
    setPermissions(prev => {
      const updatedProfilePerms = (prev[selectedProfile] || []).map((perm, idx) => {
        if (idx === moduleIndex) {
          return { ...perm, [field]: !perm[field] };
        }
        return perm;
      });
      return {
        ...prev,
        [selectedProfile]: updatedProfilePerms
      };
    });
    
    toast.success('Permission updated dynamically!');
  };

  const handleSave = async () => {
    if (!selectedProfile) return;
    try {
      // Fetch profiles to get the ID of the selected profile
      const profRes = await api.get('/api/configuration/profiles');
      const profilesData = profRes.data?.data || [];
      const profileObj = profilesData.find(p => p.name === selectedProfile);
      
      if (!profileObj) {
        toast.error(`Profile '${selectedProfile}' not found in database.`);
        return;
      }

      const payload = {
        profileId: profileObj._id || profileObj.id,
        permissions: permissions[selectedProfile]
      };

      await api.put('/api/configuration/permissions', payload);
      toast.success(`Permissions for ${selectedProfile} saved successfully!`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save permissions');
    }
  };

  const activePerms = selectedProfile ? permissions[selectedProfile] : [];

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">PERMISSIONS</h2>
          <button
            onClick={onBack}
            className="p-1 hover:bg-gray-200 rounded transition-colors focus:outline-none"
            title="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600 hover:text-[#1f375b]" />
          </button>
        </div>

        {/* Profile Selector Card */}
        <div className="bg-gradient-to-r from-[#d9e8ff] to-[#f4f7fc] border border-blue-100 rounded-sm p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-12">
            <span className="text-[#1f375b] font-semibold text-sm">Profile</span>
            <div className="flex-1 max-w-xs relative border-b border-gray-400 focus-within:border-[#1f375b]">
              <select
                value={selectedProfile}
                onChange={e => setSelectedProfile(e.target.value)}
                className="w-full bg-transparent border-none py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-0 cursor-pointer"
              >
                <option value="">Select Profile</option>
                <option value="Admin">Admin</option>
                <option value="SBA">SBA</option>
                <option value="ARM">ARM</option>
                <option value="TL">TL</option>
              </select>
            </div>
          </div>
        </div>

        {/* Permissions Table (Visible only when profile selected) */}
        {selectedProfile ? (
          <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden w-full animate-in fade-in duration-300">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-[#1f375b] text-sm">
                  <th className="px-6 py-3 font-semibold w-16 text-center">#</th>
                  <th className="px-6 py-3 font-semibold w-1/4">Module</th>
                  <th className="px-6 py-3 font-semibold w-1/4">Sub-Module</th>
                  <th className="px-6 py-3 font-semibold text-center w-24">View</th>
                  <th className="px-6 py-3 font-semibold text-center w-24">Create/Add</th>
                  <th className="px-6 py-3 font-semibold text-center w-24">Edit</th>
                  <th className="px-6 py-3 font-semibold text-center w-24">Delete</th>
                </tr>
              </thead>
              <tbody>
                {(activePerms || []).map((row, index) => (
                  <tr key={index} className="border-t border-gray-200 hover:bg-gray-50 transition-colors text-sm align-middle">
                    <td className="px-6 py-3 text-gray-500 font-medium text-center">{index + 1}</td>
                    <td className="px-6 py-3 text-gray-700 font-semibold">{row.module}</td>
                    <td className="px-6 py-3 text-gray-600">{row.subModule}</td>
                    
                    {/* Checkboxes */}
                    <td className="px-6 py-3 text-center">
                      <input 
                        type="checkbox" 
                        checked={row.view} 
                        onChange={() => handleCheckboxChange(index, 'view')}
                        className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b] cursor-pointer w-4 h-4"
                      />
                    </td>
                    <td className="px-6 py-3 text-center">
                      <input 
                        type="checkbox" 
                        checked={row.add} 
                        onChange={() => handleCheckboxChange(index, 'add')}
                        className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b] cursor-pointer w-4 h-4"
                      />
                    </td>
                    <td className="px-6 py-3 text-center">
                      <input 
                        type="checkbox" 
                        checked={row.edit} 
                        onChange={() => handleCheckboxChange(index, 'edit')}
                        className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b] cursor-pointer w-4 h-4"
                      />
                    </td>
                    <td className="px-6 py-3 text-center">
                      <input 
                        type="checkbox" 
                        checked={row.delete} 
                        onChange={() => handleCheckboxChange(index, 'delete')}
                        className="rounded border-gray-300 text-[#1f375b] focus:ring-[#1f375b] cursor-pointer w-4 h-4"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button
                type="button"
                onClick={handleSave}
                className="px-6 py-2 text-xs font-bold uppercase tracking-wider bg-[#1f375b] text-white rounded hover:bg-[#162b47] transition-colors"
              >
                Save Permissions
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 rounded p-8 text-center text-gray-500 text-sm">
            Please select a profile to configure permissions.
          </div>
        )}

      </div>
    </div>
  );
};

export default PermissionAllot;




