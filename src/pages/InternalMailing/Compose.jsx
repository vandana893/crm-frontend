import React, { useState, useRef, useEffect } from "react";
import { 
  ArrowLeft, 
  Paperclip, 
  Send, 
  MoreVertical, 
  ChevronDown, 
  Info, 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Image as ImageIcon, 
  Trash2, 
  X, 
  Check, 
  Sparkles,
  Link as LinkIcon,
  Smile,
  Type,
  Maximize2,
  Minimize2
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import api from "../../api";

// Users will be fetched from API

export default function Compose() {
  const [toInput, setToInput] = useState("");
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isPlainText, setIsPlainText] = useState(false);
  
  const [employees, setEmployees] = useState([]);
  const [senderAliases, setSenderAliases] = useState([]);
  const [selectedFrom, setSelectedFrom] = useState(null);
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  
  // Rich styling flags (mock active states for toolbar)
  const [formatting, setFormatting] = useState({
    bold: false,
    italic: false,
    underline: false,
    align: "left"
  });

  const fileInputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const moreMenuRef = useRef(null);
  const fromDropdownRef = useRef(null);

  // Close suggestions, from dropdown, and more menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
      if (fromDropdownRef.current && !fromDropdownRef.current.contains(event.target)) {
        setShowFromDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch users/employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await api.get('/api/configuration/employees');
        if (res.data && res.data.success) {
          const fetchedEmployees = res.data.data.map(emp => ({
            id: emp._id,
            name: emp.name,
            email: emp.email,
            avatarColor: "bg-blue-600",
            initial: emp.name ? emp.name.charAt(0).toUpperCase() : "E"
          }));
          setEmployees(fetchedEmployees);
        }
      } catch (error) {
        console.error("Failed to fetch employees", error);
      }
    };
    fetchEmployees();

    // Setup sender (current logged in user)
    try {
      const userStr = sessionStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        const currentUserAlias = { email: user.email || "no-email@crm.com", label: user.name || "User", role: user.role || "User" };
        setSenderAliases([currentUserAlias]);
        setSelectedFrom(currentUserAlias);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Filter employees based on search input
  const filteredEmployees = employees.filter(emp => {
    const isAlreadySelected = selectedRecipients.some(selected => selected.id === emp.id);
    const matchesSearch = emp.name.toLowerCase().includes(toInput.toLowerCase()) || 
                          emp.email.toLowerCase().includes(toInput.toLowerCase());
    return !isAlreadySelected && matchesSearch;
  });

  // Handle adding recipient
  const addRecipient = (employee) => {
    setSelectedRecipients([...selectedRecipients, employee]);
    setToInput("");
    setShowSuggestions(false);
    toast.success(`Added ${employee.name}`);
  };

  // Handle removing recipient
  const removeRecipient = (id) => {
    setSelectedRecipients(selectedRecipients.filter(emp => emp.id !== id));
  };

  // Handle attachment selection
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newAttachments = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: (file.size / 1024).toFixed(1) + " KB",
      progress: 0,
      status: "uploading",
      file: file
    }));

    setAttachments(prev => [...prev, ...newAttachments]);

    // Simulate upload progress
    newAttachments.forEach(att => {
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 30) + 10;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          setAttachments(prev => 
            prev.map(item => item.id === att.id ? { ...item, progress: 100, status: "complete" } : item)
          );
        } else {
          setAttachments(prev => 
            prev.map(item => item.id === att.id ? { ...item, progress: currentProgress } : item)
          );
        }
      }, 300);
    });

    // Reset input
    e.target.value = "";
  };

  // Remove attachment
  const removeAttachment = (id) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
    toast.error("Attachment removed");
  };

  // Handle Send action
  const handleSend = async (e) => {
    e.preventDefault();
    if (selectedRecipients.length === 0) {
      toast.error("Please add at least one recipient");
      return;
    }
    if (!subject.trim()) {
      if (!window.confirm("Send this message without a subject?")) {
        return;
      }
    }

    setIsSending(true);
    toast.loading("Sending email...", { id: "sending-toast" });

    try {
      const formData = new FormData();
      formData.append("from", selectedFrom.email);
      selectedRecipients.forEach(emp => {
        formData.append("to", emp.email);
      });
      formData.append("subject", subject);
      
      if (isPlainText) {
        formData.append("plainTextBody", message);
      } else {
        // Since formatting flags are mostly for UI in this mock, we just send message as html
        formData.append("htmlBody", message);
        formData.append("plainTextBody", message);
      }

      attachments.forEach(att => {
        if (att.file) formData.append("attachments", att.file);
      });

      await api.post("/api/mail/send", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("Email sent successfully!", { id: "sending-toast" });
      
      // Reset form
      setSelectedRecipients([]);
      setSubject("");
      setMessage("");
      setAttachments([]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to send email. Please try again.", { id: "sending-toast" });
    } finally {
      setIsSending(false);
    }
  };

  // Trigger Discard Confirmation Modal
  const handleDiscard = () => {
    setShowDiscardConfirm(true);
  };

  // Actually execute Discard
  const executeDiscard = () => {
    setSelectedRecipients([]);
    setSubject("");
    setMessage("");
    setAttachments([]);
    setShowDiscardConfirm(false);
    toast.error("Draft discarded");
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-2">
      <Toaster position="top-right" />
      {/* Compose Container Card */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[80vh]">
        
        {/* Navy Blue Header - Gmail Style with Premium Accents */}
        <div className="bg-[#1f375b] text-white px-6 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer" title="Back">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h2 className="text-lg font-bold tracking-wide flex items-center gap-2">
                Compose Mail 
                <span className="text-xs bg-blue-500/30 text-blue-300 font-medium px-2 py-0.5 rounded-full border border-blue-400/20">Internal</span>
                {isUrgent && (
                  <span className="text-[10px] bg-red-500 text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse border border-red-400">Urgent</span>
                )}
              </h2>
              <p className="text-xs text-gray-300">Send message to team members</p>
            </div>
          </div>
          
          {/* Action icons at the top */}
          <div className="flex items-center gap-2 relative">
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer" 
              title="Attach File"
            >
              <Paperclip size={20} />
            </button>
            <button 
              onClick={handleSend}
              disabled={isSending}
              className="p-2 hover:bg-white/10 rounded-full text-blue-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center" 
              title="Send Message"
            >
              <Send size={20} className={isSending ? "animate-pulse" : ""} />
            </button>
            <div className="relative" ref={moreMenuRef}>
              <button 
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer flex items-center justify-center" 
                title="More options"
              >
                <MoreVertical size={20} />
              </button>
              
              {showMoreMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-xl border border-gray-100 py-1.5 z-50 animate-fadeIn">
                  <button
                    type="button"
                    onClick={async () => {
                      setShowMoreMenu(false);
                      toast.loading("Saving draft...", { id: "draft-toast" });
                      try {
                        const formData = new FormData();
                        formData.append("from", selectedFrom.email);
                        selectedRecipients.forEach(emp => {
                          formData.append("to", emp.email);
                        });
                        formData.append("subject", subject);
                        if (isPlainText) {
                          formData.append("plainTextBody", message);
                        } else {
                          formData.append("htmlBody", message);
                        }
                        attachments.forEach(att => {
                          if (att.file) formData.append("attachments", att.file);
                        });
                        await api.post("/api/mail/draft", formData, {
                          headers: { "Content-Type": "multipart/form-data" }
                        });
                        toast.success("Draft saved successfully!", { id: "draft-toast" });
                      } catch (error) {
                        toast.error("Failed to save draft", { id: "draft-toast" });
                      }
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setIsUrgent(!isUrgent);
                      toast.success(isUrgent ? "Marked as normal priority" : "Marked as Urgent priority");
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-xs font-semibold transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Mark as Urgent</span>
                    {isUrgent && <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setIsPlainText(!isPlainText);
                      toast.success(isPlainText ? "Rich text mode enabled" : "Plain text mode enabled");
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-xs font-semibold transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Plain Text Mode</span>
                    {isPlainText && <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.2 rounded">ON</span>}
                  </button>
                  <hr className="my-1 border-gray-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      handleDiscard();
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Discard Draft
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Email Header Fields (From, To, Subject) */}
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 space-y-3.5 relative">
          
          {/* FROM Field */}
          <div className="flex items-center justify-between border-b border-gray-200/80 pb-2 relative" ref={fromDropdownRef}>
            <div 
              onClick={() => setShowFromDropdown(!showFromDropdown)}
              className="flex items-center gap-3 cursor-pointer select-none flex-1"
            >
              <span className="text-sm font-semibold text-gray-500 w-12">From</span>
              {selectedFrom ? (
                <>
                  <span className="text-sm font-bold text-[#1f375b] hover:text-blue-700 transition-colors">{selectedFrom.email}</span>
                  <span className="text-xs text-[#1f375b] bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-full font-semibold">
                    {selectedFrom.label}
                  </span>
                </>
              ) : (
                <span className="text-sm font-bold text-gray-400">Select Sender</span>
              )}
            </div>
            <button 
              type="button"
              onClick={() => setShowFromDropdown(!showFromDropdown)}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1 cursor-pointer flex items-center justify-center"
            >
              <ChevronDown size={16} className={`transition-transform duration-200 ${showFromDropdown ? "rotate-180" : ""}`} />
            </button>

            {/* From Selector Dropdown */}
            {showFromDropdown && (
              <div className="absolute left-14 top-full mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeIn text-gray-800">
                <div className="bg-[#1f375b]/5 px-3 py-2 border-b border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1f375b] tracking-wider uppercase">
                    Select Sender Alias
                  </span>
                  <Info size={12} className="text-gray-400" />
                </div>
                <div className="divide-y divide-gray-50 max-h-60 overflow-y-auto">
                  {senderAliases.map((alias) => (
                    <button
                      key={alias.email}
                      type="button"
                      onClick={() => {
                        setSelectedFrom(alias);
                        setShowFromDropdown(false);
                        toast.success(`Switched sender to ${alias.email}`);
                      }}
                      className={`w-full px-4 py-2.5 hover:bg-blue-50/60 flex items-center justify-between transition-colors text-left cursor-pointer ${
                        selectedFrom && selectedFrom.email === alias.email ? "bg-blue-50/30 font-bold" : ""
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-gray-800">{alias.label}</p>
                        <p className="text-xs text-gray-500">{alias.email}</p>
                      </div>
                      {selectedFrom && selectedFrom.email === alias.email && (
                        <Check size={16} className="text-[#1f375b]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TO Field with Auto-Suggestions and Chips */}
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-200/80 pb-2 min-h-[38px] relative">
            <span className="text-sm font-semibold text-gray-500 w-12">To</span>
            
            {/* Selected Recipients Chips */}
            <div className="flex flex-wrap gap-1.5 items-center">
              {selectedRecipients.map(emp => (
                <div 
                  key={emp.id} 
                  className="flex items-center gap-1.5 bg-blue-50 text-[#1f375b] border border-blue-200 rounded-full py-0.5 pl-1.5 pr-2 text-xs font-semibold shadow-sm hover:bg-blue-100 transition-colors"
                >
                  <div className={`w-4 h-4 rounded-full ${emp.avatarColor} text-white flex items-center justify-center text-[9px] font-bold`}>
                    {emp.initial}
                  </div>
                  <span>{emp.name}</span>
                  <button 
                    type="button" 
                    onClick={() => removeRecipient(emp.id)} 
                    className="text-[#1f375b]/60 hover:text-[#1f375b] rounded-full hover:bg-blue-200 p-0.5 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              
              {/* Recipient Input */}
              <input
                type="text"
                value={toInput}
                onChange={(e) => {
                  setToInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder={selectedRecipients.length === 0 ? "Search employee name or email..." : ""}
                className="flex-1 min-w-[200px] border-none outline-none text-sm text-gray-800 placeholder-gray-400 bg-transparent py-0.5"
              />
            </div>

            {/* Suggestions Dropdown (Gmail Style) */}
            {showSuggestions && (
              <div 
                ref={suggestionsRef}
                className="absolute left-14 top-full mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeIn"
              >
                <div className="bg-[#1f375b]/5 px-3 py-2 flex items-center justify-between border-b border-gray-100">
                  <span className="text-xs font-bold text-[#1f375b] tracking-wider uppercase flex items-center gap-1">
                    Suggestions
                  </span>
                  <Info size={12} className="text-gray-400" />
                </div>
                
                <div className="max-h-60 overflow-y-auto divide-y divide-gray-50">
                  {filteredEmployees.length > 0 ? (
                    filteredEmployees.map(emp => (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => addRecipient(emp)}
                        className="w-full px-4 py-2.5 hover:bg-blue-50/60 flex items-center gap-3 transition-colors text-left cursor-pointer"
                      >
                        <div className={`w-8 h-8 rounded-full ${emp.avatarColor} text-white flex items-center justify-center font-bold text-sm shadow-sm`}>
                          {emp.initial}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{emp.name}</p>
                          <p className="text-xs text-gray-500 truncate">{emp.email}</p>
                        </div>
                        <Check size={14} className="text-transparent hover:text-blue-500 ml-auto" />
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-sm text-gray-400 text-center">
                      {toInput ? "No employees found" : "Type to search employees"}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* SUBJECT Field */}
          <div className="flex items-center gap-3 border-b border-gray-200/80 pb-2">
            <span className="text-sm font-semibold text-gray-500 w-12">Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter subject here..."
              className="flex-1 border-none outline-none text-sm font-semibold text-gray-800 placeholder-gray-400 bg-transparent py-0.5"
            />
          </div>
        </div>

        {/* File Attachments List Section */}
        {attachments.length > 0 && (
          <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
            <h4 className="text-xs font-bold text-[#1f375b] tracking-wider uppercase mb-2">Attachments</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {attachments.map(att => (
                <div 
                  key={att.id} 
                  className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 bg-white hover:shadow-sm transition-shadow text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-3">
                    <div className="w-8 h-8 rounded bg-blue-50 text-[#1f375b] flex items-center justify-center flex-shrink-0">
                      <Paperclip size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-700 truncate" title={att.name}>{att.name}</p>
                      <p className="text-[10px] text-gray-400">{att.size}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {att.status === "uploading" ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full transition-all duration-300"
                            style={{ width: `${att.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-[10px] text-gray-500 font-mono">{att.progress}%</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-green-600 font-bold bg-green-50 px-1.5 py-0.5 rounded border border-green-200">
                        Uploaded
                      </span>
                    )}
                    <button 
                      type="button" 
                      onClick={() => removeAttachment(att.id)}
                      className="text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100 p-1 transition-colors cursor-pointer"
                      title="Remove file"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Message body (textarea) with formatting styling */}
        <div className="flex-1 p-6 flex flex-col min-h-[300px]">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Compose your email here..."
            className={`w-full flex-1 border-none outline-none resize-none text-sm text-gray-800 placeholder-gray-400 bg-transparent min-h-[250px]
              ${formatting.bold ? "font-bold" : ""} 
              ${formatting.italic ? "italic" : ""} 
              ${formatting.underline ? "underline" : ""} 
              text-${formatting.align}
            `}
          />
        </div>

        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          multiple 
          className="hidden" 
        />

        {/* Bottom Action Footer - Desktop Gmail Style */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            {/* Send button */}
            <button
              onClick={handleSend}
              disabled={isSending}
              className="flex items-center gap-2 bg-[#1f375b] text-white font-bold text-sm px-6 py-2.5 rounded-full hover:bg-opacity-95 shadow-md shadow-blue-900/10 hover:shadow-lg active:scale-95 transition-all cursor-pointer disabled:opacity-55"
            >
              <span>{isSending ? "Sending..." : "Send"}</span>
              <Send size={14} />
            </button>

            {/* Mock Rich Text Toolbar Toggle */}
            <span className="w-px h-6 bg-gray-200 mx-1"></span>

            {/* Bold */}
            <button
              type="button"
              onClick={() => setFormatting({ ...formatting, bold: !formatting.bold })}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${formatting.bold ? "bg-[#1f375b] text-white" : "bg-[#1f375b]/10 text-[#1f375b] hover:bg-[#1f375b]/20"}`}
              title="Bold"
            >
              <Bold size={16} />
            </button>

            {/* Italic */}
            <button
              type="button"
              onClick={() => setFormatting({ ...formatting, italic: !formatting.italic })}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${formatting.italic ? "bg-[#1f375b] text-white" : "bg-[#1f375b]/10 text-[#1f375b] hover:bg-[#1f375b]/20"}`}
              title="Italic"
            >
              <Italic size={16} />
            </button>

            {/* Underline */}
            <button
              type="button"
              onClick={() => setFormatting({ ...formatting, underline: !formatting.underline })}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${formatting.underline ? "bg-[#1f375b] text-white" : "bg-[#1f375b]/10 text-[#1f375b] hover:bg-[#1f375b]/20"}`}
              title="Underline"
            >
              <Underline size={16} />
            </button>

            {/* Alignments */}
            <button
              type="button"
              onClick={() => setFormatting({ ...formatting, align: "left" })}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${formatting.align === "left" ? "bg-[#1f375b] text-white" : "bg-[#1f375b]/10 text-[#1f375b] hover:bg-[#1f375b]/20"}`}
              title="Align Left"
            >
              <AlignLeft size={16} />
            </button>
            
            <button
              type="button"
              onClick={() => setFormatting({ ...formatting, align: "center" })}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${formatting.align === "center" ? "bg-[#1f375b] text-white" : "bg-[#1f375b]/10 text-[#1f375b] hover:bg-[#1f375b]/20"}`}
              title="Align Center"
            >
              <AlignCenter size={16} />
            </button>
            
            <button
              type="button"
              onClick={() => setFormatting({ ...formatting, align: "right" })}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${formatting.align === "right" ? "bg-[#1f375b] text-white" : "bg-[#1f375b]/10 text-[#1f375b] hover:bg-[#1f375b]/20"}`}
              title="Align Right"
            >
              <AlignRight size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Trash / Discard Draft */}
            <button
              type="button"
              onClick={handleDiscard}
              className="p-2.5 bg-red-100 text-red-600 hover:bg-red-200 rounded-full transition-colors cursor-pointer ml-2"
              title="Discard draft"
            >
              <Trash2 size={18} />
            </button>
          </div>

        </div>

      </div>

      {/* Discard Confirmation Modal */}
      {showDiscardConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs transition-opacity duration-300">
          {/* Modal Container */}
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 max-w-sm w-full mx-4 overflow-hidden z-50 animate-scaleUp">
            <div className="flex flex-col items-center text-center text-gray-800">
              
              {/* Alert Warning/Trash Icon in circle */}
              <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 border border-red-100/50 flex items-center justify-center mb-4">
                <Trash2 size={26} />
              </div>
              
              <h3 className="text-lg font-bold text-gray-800 mb-1.5">Discard Draft?</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">
                Are you sure you want to discard this draft? You will lose all recipient details, subject line, and composed message. This action cannot be undone.
              </p>
              
              {/* Buttons */}
              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setShowDiscardConfirm(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={executeDiscard}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-semibold text-white shadow-md shadow-red-200/20 active:scale-95 transition-all cursor-pointer"
                >
                  Discard
                </button>
              </div>
              
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
