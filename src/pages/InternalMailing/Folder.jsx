import React, { useState, useEffect, useRef } from "react";
import { Folder as FolderIcon, Plus, X, Trash2, Info, ArrowLeft, Mail } from "lucide-react";
import { toast } from "react-hot-toast";
import api from '../../api';

export default function Folder() {
  const [folders, setFolders] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [selectedFolder, setSelectedFolder] = useState(null); // stores active folder object to view its contents

  const createModalRef = useRef(null);

  // Close modals clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (createModalRef.current && !createModalRef.current.contains(event.target)) {
        setShowCreateModal(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load folders
  const loadFolders = async () => {
    try {
      const response = await api.get('/api/internal-mailing/folders');
      setFolders(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load folders');
    }
  };

  useEffect(() => {
    loadFolders();
  }, []);

  // Create folder
  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) {
      toast.error("Please enter a folder name");
      return;
    }

    try {
      await api.post('/api/internal-mailing/folders', {
        name: newFolderName.trim(),
        count: 0
      });
      setNewFolderName("");
      setShowCreateModal(false);
      toast.success(`Folder created successfully`);
      loadFolders();
    } catch (error) {
      console.error(error);
      toast.error("Error creating folder");
    }
  };

  // Delete folder
  const handleDeleteFolder = async (e, folderToDelete) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete the folder "${folderToDelete.name}"?`)) {
      try {
        const id = folderToDelete._id || folderToDelete.id;
        if (id) {
          await api.delete(`/api/internal-mailing/folders/${id}`);
          if (selectedFolder && (selectedFolder._id === id || selectedFolder.id === id)) {
            setSelectedFolder(null);
          }
          toast.success(`Folder "${folderToDelete.name}" deleted`);
          loadFolders();
        }
      } catch (error) {
        console.error(error);
        toast.error("Error deleting folder");
      }
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-2 relative">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[75vh]">
        
        {/* Navy Blue Header */}
        <div className="bg-[#1f375b] text-white px-6 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            {selectedFolder ? (
              <button 
                onClick={() => setSelectedFolder(null)} 
                className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer mr-1"
                title="Back to folders"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <FolderIcon size={22} className="text-blue-300 animate-pulse" />
            )}
            <div>
              <h2 className="text-lg font-bold tracking-wide">
                {selectedFolder ? `Folder: ${selectedFolder.name}` : "Custom Folders"}
              </h2>
              <p className="text-xs text-gray-300">
                {selectedFolder ? "Viewing emails in folder" : "Create custom labels to organize your internal emails"}
              </p>
            </div>
          </div>
          {!selectedFolder && (
            <button 
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
            >
              <Plus size={14} />
              <span>Create Folder</span>
            </button>
          )}
        </div>

        {selectedFolder ? (
          /* Folder Emails Detail View */
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-gray-50/30">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-[#1f375b] mb-4 border border-blue-100/50">
              <Mail size={26} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">No Emails inside "{selectedFolder.name}"</h3>
            <p className="text-sm text-gray-500 max-w-sm mb-6">
              You haven't tagged or moved any messages to this folder yet. Drag emails or label them to keep your workflow organized.
            </p>
            <button
              onClick={() => setSelectedFolder(null)}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold cursor-pointer transition-colors"
            >
              <ArrowLeft size={14} /> Back to Folder List
            </button>
          </div>
        ) : (
          /* Folders Grid View */
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 flex-1 bg-gray-50/20">
            {folders.map((folder) => (
              <div 
                key={folder._id || folder.id} 
                onClick={() => setSelectedFolder(folder)}
                className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-40 group relative hover:border-blue-200 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-blue-50 text-[#1f375b] border border-blue-100/50">
                        <FolderIcon size={16} />
                      </span>
                      <h3 className="font-bold text-gray-800 text-base truncate max-w-[150px]">{folder.name}</h3>
                    </div>
                    <button
                      onClick={(e) => handleDeleteFolder(e, folder)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all cursor-pointer"
                      title="Delete Folder"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 font-medium">
                    Personal Label folder
                  </p>
                </div>
                
                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                    {folder.count} Emails
                  </span>
                  <span className="text-xs font-bold text-blue-600 hover:text-blue-700">
                    Open Folder &rarr;
                  </span>
                </div>
              </div>
            ))}

            {folders.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                <FolderIcon size={36} className="mb-2 text-gray-300 animate-bounce" />
                <p className="text-sm font-bold text-gray-700 mb-1">No Custom Folders</p>
                <p className="text-xs text-gray-400 max-w-xs mb-4">Create folders to categorize lists, tasks, projects, or alerts.</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-[#1f375b] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer animate-pulse"
                >
                  Create Folder
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE NEW FOLDER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs transition-opacity duration-300">
          <div 
            ref={createModalRef}
            className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 max-w-sm w-full mx-4 overflow-hidden z-50 animate-scaleUp text-gray-800"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-[#1f375b] flex items-center gap-1.5">
                <FolderIcon size={18} /> Create Custom Folder
              </h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-650 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-mono">Folder Name</label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. Invoices, Critical"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 text-gray-800 placeholder-gray-400"
                  required
                />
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
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
