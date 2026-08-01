import React, { useState, useEffect } from "react";
import { 
  Mail, 
  RefreshCw, 
  Star, 
  Info, 
  Inbox as InboxIcon, 
  Trash2, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Search,
  ArrowLeft,
  Send,
  CornerUpLeft,
  MailOpen,
  Filter
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api";



export default function Inbox() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkedIds, setCheckedIds] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Reply mock state
  const [replyMessage, setReplyMessage] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  // Load emails
  const loadEmails = async () => {
    try {
      const response = await api.get('/api/mail/inbox');
      if (response.data && response.data.success) {
        const backendEmails = response.data.data.map(email => ({
          id: email._id,
          from: { name: email.from, email: email.from, avatarColor: "bg-blue-600", initial: email.from.charAt(0).toUpperCase() },
          to: email.to.map(t => ({ name: t, email: t })),
          subject: email.subject || "(No Subject)",
          message: email.plainTextBody || "",
          date: new Date(email.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
          starred: false,
          read: email.isRead || false,
          urgent: false,
          attachments: email.attachments || []
        }));
        setEmails(backendEmails);
      }
    } catch (error) {
      toast.error("Failed to load inbox");
      setEmails([]);
    }
  };

  useEffect(() => {
    loadEmails();
  }, []);

  // Refresh trigger
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      loadEmails();
      setIsRefreshing(false);
      toast.success("Inbox refreshed");
    }, 800);
  };

  // Toggle Star
  const toggleStar = (e, id) => {
    e.stopPropagation();
    const updated = emails.map(email => 
      email.id === id ? { ...email, starred: !email.starred } : email
    );
    setEmails(updated);
    localStorage.setItem("nexus_inbox_emails", JSON.stringify(updated));
  };

  // Toggle Checkbox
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

  // Delete single or selected
  const deleteEmails = async (idsToDelete) => {
    if (window.confirm(`Are you sure you want to delete ${idsToDelete.length} item(s)?`)) {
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
        toast.success("Message(s) deleted");
      } catch (error) {
        toast.error("Failed to delete email(s)");
      }
    }
  };

  // Mark selected as read or unread
  const markReadStatus = (ids, status) => {
    const updated = emails.map(email => 
      ids.includes(email.id) ? { ...email, read: status } : email
    );
    setEmails(updated);
    localStorage.setItem("nexus_inbox_emails", JSON.stringify(updated));
    if (selectedEmail && ids.includes(selectedEmail.id)) {
      setSelectedEmail({ ...selectedEmail, read: status });
    }
    toast.success(`Marked as ${status ? "read" : "unread"}`);
  };

  // View Email details
  const viewEmail = (email) => {
    setSelectedEmail(email);
    // Mark as read automatically when opened
    if (!email.read) {
      const updated = emails.map(e => e.id === email.id ? { ...e, read: true } : e);
      setEmails(updated);
      localStorage.setItem("nexus_inbox_emails", JSON.stringify(updated));
    }
  };

  // Send Reply
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    setIsReplying(true);
    toast.loading("Sending reply...", { id: "reply-toast" });

    try {
      const formData = new FormData();
      formData.append("to", selectedEmail.from.email);
      formData.append("subject", `Re: ${selectedEmail.subject}`);
      formData.append("plainTextBody", replyMessage);
      formData.append("htmlBody", replyMessage);

      await api.post("/api/mail/send", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setReplyMessage("");
      toast.success("Reply sent successfully!", { id: "reply-toast" });
    } catch (error) {
      toast.error("Failed to send reply", { id: "reply-toast" });
    } finally {
      setIsReplying(false);
    }
  };

  // Filter query
  const filteredEmails = emails.filter(email => 
    email.from.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.from.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
                title="Back to inbox"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <InboxIcon size={22} className="text-blue-300 animate-pulse" />
            )}
            <div>
              <h2 className="text-lg font-bold tracking-wide flex items-center gap-2">
                {selectedEmail ? "Read Message" : "Inbox"}
                {!selectedEmail && emails.filter(e => !e.read).length > 0 && (
                  <span className="text-[10px] bg-blue-500 text-white font-bold px-2 py-0.5 rounded-full">
                    {emails.filter(e => !e.read).length} Unread
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-300">
                {selectedEmail ? "Internal Mail Details" : "View and manage team communications"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {!selectedEmail && (
              <button 
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                title="Refresh emails"
              >
                <RefreshCw size={18} className={isRefreshing ? "animate-spin" : ""} />
              </button>
            )}
          </div>
        </div>

        {selectedEmail ? (
          /* Email Detail View */
          <div className="flex-1 flex flex-col p-6 bg-white">
            
            {/* Quick Actions Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <button
                onClick={() => setSelectedEmail(null)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#1f375b] font-bold cursor-pointer transition-colors"
              >
                <ArrowLeft size={14} /> Back to Inbox
              </button>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => markReadStatus([selectedEmail.id], false)}
                  className="p-2 hover:bg-gray-100 text-gray-500 hover:text-blue-600 rounded-full transition-colors cursor-pointer"
                  title="Mark as unread"
                >
                  <MailOpen size={16} />
                </button>
                <button
                  onClick={() => deleteEmails([selectedEmail.id])}
                  className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-full transition-colors cursor-pointer"
                  title="Delete email"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Email Subject Title */}
            <div className="mb-6 flex items-start gap-3">
              <h1 className="text-xl font-bold text-gray-800 flex-1 leading-snug">
                {selectedEmail.subject}
              </h1>
              {selectedEmail.urgent && (
                <span className="text-[9px] bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded border border-red-200 uppercase tracking-wider">
                  Urgent
                </span>
              )}
            </div>

            {/* Sender and Recipient Details */}
            <div className="flex items-start gap-3.5 mb-6 p-4 rounded-xl bg-gray-50 border border-gray-100/50">
              <div className={`w-10 h-10 rounded-full ${selectedEmail.from.avatarColor} text-white flex items-center justify-center font-bold text-base shadow-sm`}>
                {selectedEmail.from.initial}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h4 className="font-bold text-sm text-gray-800 truncate">{selectedEmail.from.name}</h4>
                  <span className="text-[11px] text-gray-400 font-medium">{selectedEmail.date}</span>
                </div>
                <p className="text-xs text-gray-500 truncate">&lt;{selectedEmail.from.email}&gt;</p>
                <p className="text-[11px] text-gray-400 mt-1 font-mono">To: admin@nexus.com</p>
              </div>
            </div>

            {/* Message Body */}
            <div className="flex-1 whitespace-pre-line text-sm text-gray-700 leading-relaxed px-1 mb-8 max-w-none border-b border-gray-100 pb-8">
              {selectedEmail.message}
            </div>

            {/* Quick Reply Form */}
            <form onSubmit={handleSendReply} className="mt-4 bg-gray-50 border border-gray-200/80 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <CornerUpLeft size={16} className="text-gray-500" />
                <span className="text-xs font-bold text-gray-600">Reply to {selectedEmail.from.name}</span>
              </div>
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder={`Type your reply here...`}
                className="w-full h-24 bg-white border border-gray-200 rounded-lg p-3 text-xs outline-none focus:border-blue-500 text-gray-800 placeholder-gray-400 resize-none transition-colors"
                required
              />
              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  disabled={isReplying || !replyMessage.trim()}
                  className="flex items-center gap-1.5 bg-[#1f375b] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-opacity-95 shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-55"
                >
                  <span>{isReplying ? "Sending..." : "Send Reply"}</span>
                  <Send size={12} />
                </button>
              </div>
            </form>

          </div>
        ) : (
          /* Emails List View */
          <div className="flex-1 flex flex-col bg-white">
            
            {/* Search and Filters Bar */}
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
                  <div className="flex items-center gap-1.5 bg-white border border-gray-200/80 px-2 py-1 rounded-lg shadow-sm">
                    <button
                      onClick={() => markReadStatus(checkedIds, true)}
                      className="p-1 hover:bg-gray-100 text-gray-500 hover:text-blue-600 rounded transition-colors text-xs font-bold cursor-pointer"
                      title="Mark as read"
                    >
                      Read
                    </button>
                    <span className="w-px h-3.5 bg-gray-200"></span>
                    <button
                      onClick={() => markReadStatus(checkedIds, false)}
                      className="p-1 hover:bg-gray-100 text-gray-500 hover:text-blue-600 rounded transition-colors text-xs font-bold cursor-pointer"
                      title="Mark as unread"
                    >
                      Unread
                    </button>
                    <span className="w-px h-3.5 bg-gray-200"></span>
                    <button
                      onClick={() => deleteEmails(checkedIds)}
                      className="p-1 hover:bg-red-50 text-red-500 rounded transition-colors text-xs font-bold cursor-pointer"
                      title="Delete selected"
                    >
                      Delete
                    </button>
                    <span className="text-[10px] text-gray-400 ml-1 font-mono">({checkedIds.length} selected)</span>
                  </div>
                )}
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64 max-w-sm">
                <input
                  type="text"
                  placeholder="Search emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-gray-300/80 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-blue-500 text-gray-800 placeholder-gray-400 shadow-sm"
                />
                <Search size={14} className="text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Email Rows */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100 max-h-[500px]">
              {filteredEmails.length > 0 ? (
                filteredEmails.map((email) => (
                  <div
                    key={email.id}
                    onClick={() => viewEmail(email)}
                    className={`flex items-center gap-3 px-4 py-3 hover:bg-blue-50/20 transition-all cursor-pointer group ${
                      !email.read ? "bg-blue-50/5" : ""
                    }`}
                  >
                    {/* Checkbox (stop propagation) */}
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

                    {/* Star (stop propagation) */}
                    <button
                      type="button"
                      onClick={(e) => toggleStar(e, email.id)}
                      className={`p-1 hover:bg-gray-100 rounded flex-shrink-0 cursor-pointer transition-colors ${
                        email.starred ? "text-amber-500 hover:text-amber-600" : "text-gray-300 hover:text-gray-400"
                      }`}
                    >
                      <Star size={16} fill={email.starred ? "currentColor" : "none"} />
                    </button>

                    {/* Sender Avatar */}
                    <div className={`w-8 h-8 rounded-full ${email.from.avatarColor} text-white flex items-center justify-center font-bold text-xs shadow-xs flex-shrink-0`}>
                      {email.from.initial}
                    </div>

                    {/* Sender Name */}
                    <div className="w-28 sm:w-36 flex-shrink-0 truncate">
                      <span className={`text-xs ${!email.read ? "font-bold text-gray-900" : "text-gray-600 font-medium"}`}>
                        {email.from.name}
                      </span>
                    </div>

                    {/* Subject + Snippet */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {email.urgent && (
                          <span className="text-[8px] bg-red-100 text-red-600 font-extrabold px-1 rounded flex-shrink-0">
                            Urgent
                          </span>
                        )}
                        <p className={`text-xs truncate ${!email.read ? "font-bold text-gray-900" : "text-gray-600"}`}>
                          {email.subject}
                          <span className="font-normal text-gray-400 ml-1.5">— {email.message}</span>
                        </p>
                      </div>
                    </div>

                    {/* Date */}
                    <div className="w-16 text-right flex-shrink-0 text-[10px] text-gray-400 font-medium">
                      {email.date.split(",")[0]}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center text-gray-400">
                  <Mail size={32} className="mb-2 text-gray-300" />
                  <p className="text-xs font-semibold">No emails match your search query</p>
                </div>
              )}
            </div>

            {/* Pagination / Info Footer */}
            <div className="p-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 bg-gray-50/50">
              <div className="flex items-center gap-1.5">
                <Info size={12} className="text-gray-400" />
                <span>Showing {filteredEmails.length} messages</span>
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
