import React, { useState, useEffect, useRef } from "react";
import { Users, Plus, Shield, Trash2, X, Check, UserPlus, Info } from "lucide-react";
import { toast } from "react-hot-toast";
import api from '../../api';

// Complete list of mock CRM employees for references
const ALL_EMPLOYEES = [
  { id: 1, name: "Tanisha Muniya", email: "tanisha.muniya@nexus.com", avatarColor: "bg-pink-500", initial: "T", role: "Business Executive" },
  { id: 2, name: "Rahul Sharma", email: "rahul.sharma@nexus.com", avatarColor: "bg-blue-600", initial: "R", role: "Sales Manager" },
  { id: 3, name: "Priya Verma", email: "priya.verma@nexus.com", avatarColor: "bg-purple-600", initial: "P", role: "Team Leader" },
  { id: 4, name: "Amit Patel", email: "amit.patel@nexus.com", avatarColor: "bg-amber-500", initial: "A", role: "Senior Consultant" },
  { id: 5, name: "Neha Gupta", email: "neha.gupta@nexus.com", avatarColor: "bg-emerald-500", initial: "N", role: "Business Coordinator" },
  { id: 6, name: "Vikram Rathore", email: "vikram.rathore@nexus.com", avatarColor: "bg-indigo-600", initial: "V", role: "Quality Analyst" },
  { id: 7, name: "Shweta Tiwari", email: "shweta.tiwari@nexus.com", avatarColor: "bg-rose-500", initial: "S", role: "Support Executive" },
  { id: 8, name: "Admin User", email: "admin@nexus.com", avatarColor: "bg-blue-900", initial: "A", role: "Administrator" }
];

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(null); // stores group object being inspected
  
  // Create group form states
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);

  // Add member select state inside view members modal
  const [addMemberId, setAddMemberId] = useState("");

  const createModalRef = useRef(null);
  const membersModalRef = useRef(null);

  // Close modals clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (createModalRef.current && !createModalRef.current.contains(event.target)) {
        setShowCreateModal(false);
      }
      if (membersModalRef.current && !membersModalRef.current.contains(event.target)) {
        setShowMembersModal(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load groups
  const loadGroups = async () => {
    try {
      const response = await api.get('/api/internal-mailing/groups');
      setGroups(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load groups');
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  // Toggle member checked in creation form
  const toggleFormMember = (id) => {
    if (selectedMemberIds.includes(id)) {
      setSelectedMemberIds(selectedMemberIds.filter(item => item !== id));
    } else {
      setSelectedMemberIds([...selectedMemberIds, id]);
    }
  };

  // Create Group submit
  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    if (selectedMemberIds.length === 0) {
      toast.error("Please select at least one member");
      return;
    }

    try {
      await api.post('/api/internal-mailing/groups', {
        name: newGroupName,
        description: newGroupDesc,
        memberIds: selectedMemberIds
      });

      // Reset Form
      setNewGroupName("");
      setNewGroupDesc("");
      setSelectedMemberIds([]);
      setShowCreateModal(false);
      toast.success(`Group created successfully`);
      loadGroups();
    } catch (error) {
      console.error(error);
      toast.error("Error creating group");
    }
  };

  // Delete Group
  const handleDeleteGroup = async (e, groupToDelete) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete the group "${groupToDelete.name}"?`)) {
      try {
        const id = groupToDelete._id || groupToDelete.id;
        await api.delete(`/api/internal-mailing/groups/${id}`);
        toast.success(`Group "${groupToDelete.name}" deleted`);
        loadGroups();
      } catch (error) {
        console.error(error);
        toast.error("Error deleting group");
      }
    }
  };

  // Add member to group in View Members modal
  const handleAddMemberToGroup = async (e) => {
    e.preventDefault();
    if (!addMemberId) return;

    try {
      const parsedId = parseInt(addMemberId);
      const newIds = showMembersModal.memberIds.includes(parsedId) 
        ? showMembersModal.memberIds 
        : [...showMembersModal.memberIds, parsedId];

      const groupId = showMembersModal._id || showMembersModal.id;
      
      await api.put(`/api/internal-mailing/groups/${groupId}`, {
        ...showMembersModal,
        memberIds: newIds
      });

      setAddMemberId("");
      toast.success("Member added to group");
      loadGroups();
      
      // Update local modal state for responsiveness
      setShowMembersModal(prev => ({ ...prev, memberIds: newIds }));
    } catch (error) {
      console.error(error);
      toast.error("Error adding member");
    }
  };

  // Remove member from group in View Members modal
  const handleRemoveMemberFromGroup = async (memberId) => {
    if (showMembersModal.memberIds.length <= 1) {
      toast.error("A group must have at least one member");
      return;
    }

    try {
      const newIds = showMembersModal.memberIds.filter(id => id !== memberId);
      const groupId = showMembersModal._id || showMembersModal.id;

      await api.put(`/api/internal-mailing/groups/${groupId}`, {
        ...showMembersModal,
        memberIds: newIds
      });

      toast.success("Member removed from group");
      loadGroups();
      
      // Update local modal state
      setShowMembersModal(prev => ({ ...prev, memberIds: newIds }));
    } catch (error) {
      console.error(error);
      toast.error("Error removing member");
    }
  };

  // Get details of members in a group
  const getGroupMembers = (memberIds) => {
    return ALL_EMPLOYEES.filter(emp => memberIds.includes(emp.id));
  };

  // Get employees available to add (not yet in the active group)
  const getAvailableEmployeesToAdd = (memberIds) => {
    return ALL_EMPLOYEES.filter(emp => !memberIds.includes(emp.id));
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-2 relative">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[75vh]">
        
        {/* Navy Blue Header */}
        <div className="bg-[#1f375b] text-white px-6 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <Users size={22} className="text-blue-300 animate-pulse" />
            <div>
              <h2 className="text-lg font-bold tracking-wide">Mailing Groups</h2>
              <p className="text-xs text-gray-300">Manage internal mailing lists and groups</p>
            </div>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
          >
            <Plus size={14} />
            <span>New Group</span>
          </button>
        </div>

        {/* Groups Cards Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-1 bg-gray-50/20">
          {groups.map((group) => (
            <div 
              key={group._id || group.id} 
              className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-48 group relative hover:border-blue-200"
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-[#1f375b] border border-blue-100/50">
                      <Shield size={16} />
                    </span>
                    <h3 className="font-bold text-gray-800 text-base">{group.name}</h3>
                  </div>
                  <button
                    onClick={(e) => handleDeleteGroup(e, group)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all cursor-pointer"
                    title="Delete Group"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
                  {group.description || "No description provided."}
                </p>
              </div>
              
              <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                  {group.memberIds.length} Members
                </span>
                <button 
                  onClick={() => setShowMembersModal(group)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer transition-colors"
                >
                  View List &rarr;
                </button>
              </div>
            </div>
          ))}

          {groups.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center p-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
              <Users size={36} className="mb-2 text-gray-300" />
              <p className="text-sm font-bold text-gray-700 mb-1">No Groups Defined</p>
              <p className="text-xs text-gray-400 max-w-xs mb-4">Mailing lists let you easily send a single mail to multiple CRM members.</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-[#1f375b] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
              >
                Create First Group
              </button>
            </div>
          )}
        </div>
      </div>

      {/* CREATE NEW GROUP MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs transition-opacity duration-300">
          <div 
            ref={createModalRef}
            className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 max-w-md w-full mx-4 overflow-hidden z-50 animate-scaleUp text-gray-800"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-[#1f375b] flex items-center gap-1.5">
                <Users size={18} /> Create Mailing Group
              </h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-650 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Group Name</label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. Executives, Support"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 text-gray-800 placeholder-gray-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="Summarize the purpose of this list..."
                  className="w-full h-16 bg-white border border-gray-300 rounded-lg p-3 text-xs outline-none focus:border-blue-500 text-gray-800 placeholder-gray-400 resize-none"
                />
              </div>

              {/* Members Checklist */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Select Members ({selectedMemberIds.length} chosen)
                </label>
                <div className="border border-gray-200 rounded-lg max-h-40 overflow-y-auto divide-y divide-gray-50">
                  {ALL_EMPLOYEES.map((emp) => (
                    <div 
                      key={emp.id}
                      onClick={() => toggleFormMember(emp.id)}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-blue-50/30 cursor-pointer select-none transition-colors"
                    >
                      <div className={`w-3.5 h-3.5 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                        selectedMemberIds.includes(emp.id)
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-gray-300"
                      }`}>
                        {selectedMemberIds.includes(emp.id) && <Check size={10} />}
                      </div>
                      <div className={`w-6 h-6 rounded-full ${emp.avatarColor} text-white flex items-center justify-center font-bold text-[10px]`}>
                        {emp.initial}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-800 truncate">{emp.name}</p>
                        <p className="text-[10px] text-gray-400 truncate">{emp.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-50 mt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-[#1f375b] hover:bg-opacity-95 text-xs font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer text-center"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MEMBERS LIST & EDIT MODAL */}
      {showMembersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs transition-opacity duration-300">
          <div 
            ref={membersModalRef}
            className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 max-w-md w-full mx-4 overflow-hidden z-50 animate-scaleUp text-gray-800"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1f375b] flex items-center gap-1.5 leading-none">
                  {showMembersModal.name} Group
                </h3>
                <span className="text-[10px] text-gray-400 font-medium">Mailing Group Members</span>
              </div>
              <button 
                onClick={() => setShowMembersModal(null)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-650 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Add Member inline form */}
            {getAvailableEmployeesToAdd(showMembersModal.memberIds).length > 0 && (
              <form onSubmit={handleAddMemberToGroup} className="flex gap-2 mb-4 bg-gray-50 border border-gray-150 p-2 rounded-xl">
                <select
                  value={addMemberId}
                  onChange={(e) => setAddMemberId(e.target.value)}
                  className="flex-1 bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 text-gray-850"
                  required
                >
                  <option value="">Select Employee to Add...</option>
                  {getAvailableEmployeesToAdd(showMembersModal.memberIds).map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={!addMemberId}
                  className="flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold px-3 py-1.5 rounded-lg active:scale-95 transition-all cursor-pointer flex-shrink-0"
                >
                  <UserPlus size={14} />
                  <span>Add</span>
                </button>
              </form>
            )}

            {/* Members List */}
            <div className="border border-gray-100 rounded-xl divide-y divide-gray-50 max-h-56 overflow-y-auto mb-4">
              {getGroupMembers(showMembersModal.memberIds).map(member => (
                <div key={member.id} className="flex items-center justify-between p-2.5 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-7.5 h-7.5 rounded-full ${member.avatarColor} text-white flex items-center justify-center font-bold text-xs flex-shrink-0`}>
                      {member.initial}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-800 truncate leading-tight">{member.name}</p>
                      <p className="text-[10px] text-gray-400 truncate leading-none mt-0.5">{member.email}</p>
                    </div>
                  </div>
                  
                  {/* Remove button (only if count > 1) */}
                  <button
                    type="button"
                    onClick={() => handleRemoveMemberFromGroup(member.id)}
                    className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                    title="Remove from group"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-50">
              <button
                type="button"
                onClick={() => setShowMembersModal(null)}
                className="py-2 px-6 rounded-lg bg-[#1f375b] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer"
              >
                Close List
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
