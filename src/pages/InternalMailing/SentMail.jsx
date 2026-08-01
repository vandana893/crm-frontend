import React, { useState, useEffect } from "react";
import { 
  Send, 
  Trash2, 
  Search, 
  ArrowLeft,
  Info,
  Check,
  ChevronLeft,
  ChevronRight,
  File
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api";



export default function SentMail() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkedIds, setCheckedIds] = useState([]);

  // Load emails
  const loadEmails = async () => {
    try {
      const response = await api.get('/api/mail/sent');
      if (response.data && response.data.success) {
        // Map backend format to frontend format for seamless UI transition
        const backendEmails = response.data.data.map(email => ({
          id: email._id,
          from: { email: email.from, label: email.from, role: "Sender" },
          to: email.to.map(t => ({ name: t, email: t })),
          subject: email.subject || "(No Subject)",
          message: email.plainTextBody || "",
          date: new Date(email.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
          attachments: email.attachments || []
        }));
        setEmails(backendEmails);
      }
    } catch (error) {
      toast.error("Failed to load sent emails");
      // Fallback to local storage or empty for demo if API fails entirely
      setEmails([]);
    }
  };

  useEffect(() => {
    loadEmails();
  }, []);

  const deleteEmails = async (idsToDelete) => {
    if (window.confirm(`Are you sure you want to delete ${idsToDelete.length} sent mail(s)?`)) {
      try {
        for (const id of idsToDelete) {
          await api.delete(`/api/mail/${id}`);
        }
        const updated = emails.filter(email => !idsToDelete.includes(email.id));
        setEmails(updated);
        setCheckedIds(checkedIds.filter(id => !idsToDelete.includes(id)));
        if (selectedEmail && idsToDelete.includes(selectedEmail.id)) {
          setSelectedEmail(null);
        }
        toast.success("Sent email(s) deleted");
      } catch (error) {
        toast.error("Failed to delete email(s)");
      }
    }
  };

  // Toggle check
  const toggleCheck = (e, id) => {
    e.stopPropagation();
    if (checkedIds.includes(id)) {
      setCheckedIds(checkedIds.filter(item => item !== id));
    } else {
      setCheckedIds([...checkedIds, id]);
    }
  };

  // Select all checkboxes
  const toggleSelectAll = () => {
    if (checkedIds.length === filteredEmails.length) {
      setCheckedIds([]);
    } else {
      setCheckedIds(filteredEmails.map(email => email.id));
    }
  };

  // Filter query
  const filteredEmails = emails.filter(email => {
    const recipientsString = email.to.map(t => t.name + " " + t.email).join(" ");
    return recipientsString.toLowerCase().includes(searchQuery.toLowerCase()) ||
           email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
           email.message.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="w-full max-w-5xl mx-auto py-2">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[75vh]">
        
        {/* Navy Blue Header */}
        <div className="bg-[#1f375b] text-white px-6 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            {selectedEmail ? (
              <button 
                onClick={() => setSelectedEmail(null)} 
                className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer mr-1"
                title="Back to Sent"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <Send size={20} className="text-blue-300 animate-pulse" />
            )}
            <div>
              <h2 className="text-lg font-bold tracking-wide">
                {selectedEmail ? "Sent Message Details" : "Sent Mail"}
              </h2>
              <p className="text-xs text-gray-300">
                {selectedEmail ? "Viewing sent internal mail" : "Messages sent to team members"}
              </p>
            </div>
          </div>
        </div>

        {selectedEmail ? (
          /* Detail Reading View */
          <div className="flex-1 flex flex-col p-6 bg-white">
            {/* Quick Actions Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <button
                onClick={() => setSelectedEmail(null)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#1f375b] font-bold cursor-pointer transition-colors"
              >
                <ArrowLeft size={14} /> Back to Sent List
              </button>
              
              <button
                onClick={() => deleteEmails([selectedEmail.id])}
                className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-full transition-colors cursor-pointer"
                title="Delete email"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* Email Subject Title */}
            <div className="mb-6">
              <h1 className="text-xl font-bold text-gray-800 leading-snug">
                {selectedEmail.subject}
              </h1>
            </div>

            {/* Sender and Recipients Info */}
            <div className="flex items-start gap-3.5 mb-6 p-4 rounded-xl bg-gray-50 border border-gray-100/50">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-base shadow-sm">
                A
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h4 className="font-bold text-sm text-gray-800 truncate">From: {selectedEmail.from.label}</h4>
                  <span className="text-[11px] text-gray-400 font-medium">{selectedEmail.date}</span>
                </div>
                <p className="text-xs text-gray-500 truncate">&lt;{selectedEmail.from.email}&gt;</p>
                <div className="flex flex-wrap items-center gap-1 mt-2">
                  <span className="text-[11px] text-gray-400 font-bold">To:</span>
                  {selectedEmail.to.map(rec => (
                    <span key={rec.email} className="text-[10px] bg-blue-50 text-blue-600 font-semibold px-2 py-0.5 rounded border border-blue-100">
                      {rec.name} &lt;{rec.email}&gt;
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Message Body */}
            <div className="flex-1 whitespace-pre-line text-sm text-gray-700 leading-relaxed px-1 mb-8 max-w-none">
              {selectedEmail.message}
            </div>

            {/* File Attachments if any */}
            {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
              <div className="border-t border-gray-100 pt-6 mt-6">
                <h4 className="text-xs font-bold text-[#1f375b] tracking-wider uppercase mb-2">Attachments</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {selectedEmail.attachments.map((att, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 bg-gray-50 text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <File size={14} className="text-[#1f375b]" />
                        <span className="font-semibold text-gray-700 truncate">{att.name}</span>
                        <span className="text-[10px] text-gray-400">({att.size})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        ) : (
          /* List View */
          <div className="flex-1 flex flex-col bg-white">
            
            {/* Search and Filters */}
            <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-gray-50/50">
              
              {/* Checkbox and Bulk Operations */}
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleSelectAll}
                  className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                  title="Select all"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    checkedIds.length > 0 && checkedIds.length === filteredEmails.length
                      ? "bg-blue-600 border-blue-600 text-white"
                      : checkedIds.length > 0
                        ? "bg-blue-100 border-blue-500 text-blue-500"
                        : "border-gray-300"
                  }`}>
                    {checkedIds.length > 0 && <Check size={12} />}
                  </div>
                </button>

                {checkedIds.length > 0 && (
                  <button
                    onClick={() => deleteEmails(checkedIds)}
                    className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                    <span>Delete Selected ({checkedIds.length})</span>
                  </button>
                )}
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64 max-w-sm">
                <input
                  type="text"
                  placeholder="Search sent emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-gray-300/80 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-blue-500 text-gray-800 placeholder-gray-400 shadow-sm"
                />
                <Search size={14} className="text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Sent Email Rows */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100 max-h-[500px]">
              {filteredEmails.length > 0 ? (
                filteredEmails.map((email) => (
                  <div
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50/20 transition-all cursor-pointer group"
                  >
                    {/* Checkbox */}
                    <div 
                      onClick={(e) => toggleCheck(e, email.id)} 
                      className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600 flex-shrink-0 cursor-pointer"
                    >
                      <div className={`w-3.5 h-3.5 rounded border transition-colors ${
                        checkedIds.includes(email.id)
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-gray-300"
                      }`}>
                        {checkedIds.includes(email.id) && <Check size={10} />}
                      </div>
                    </div>

                    {/* Sender Label icon */}
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-[#1f375b] flex items-center justify-center font-bold text-xs flex-shrink-0">
                      S
                    </div>

                    {/* Recipients lists */}
                    <div className="w-28 sm:w-36 flex-shrink-0 truncate">
                      <span className="text-xs text-gray-700 font-semibold">
                        To: {email.to.map(rec => rec.name).join(", ")}
                      </span>
                    </div>

                    {/* Subject + Snippet */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-600 truncate">
                        <span className="font-semibold text-gray-800">{email.subject}</span>
                        <span className="font-normal text-gray-400 ml-1.5">— {email.message}</span>
                      </p>
                    </div>

                    {/* Date */}
                    <div className="w-16 text-right flex-shrink-0 text-[10px] text-gray-400 font-medium">
                      {email.date.split(",")[0]}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center text-gray-400">
                  <Send size={32} className="mb-2 text-gray-300" />
                  <p className="text-xs font-semibold">No sent emails found</p>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            <div className="p-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 bg-gray-50/50">
              <div className="flex items-center gap-1.5">
                <Info size={12} className="text-gray-400" />
                <span>Showing {filteredEmails.length} sent messages</span>
              </div>
              <div className="flex items-center gap-2">
                <span>1-1 of 1</span>
                <div className="flex items-center gap-0.5 border border-gray-200 bg-white rounded-md overflow-hidden">
                  <button disabled className="p-1 hover:bg-gray-50 text-gray-300 transition-colors">
                    <ChevronLeft size={14} />
                  </button>
                  <span className="w-px h-4 bg-gray-200"></span>
                  <button disabled className="p-1 hover:bg-gray-50 text-gray-300 transition-colors">
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
