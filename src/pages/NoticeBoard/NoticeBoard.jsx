import React, { useState, useEffect, useRef } from "react";
import {
  ClipboardList,
  Plus,
  Filter,
  Search,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Users,
  AlignJustify,
  Maximize2,
  Minimize2,
  Printer,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api";

// Mock employee data
const EMPLOYEES = [
  { id: 1, name: "Admin User", profile: "Admin" },
  { id: 2, name: "Tanisha Muniya", profile: "Business Executive" },
  { id: 3, name: "Rahul Sharma", profile: "Sales Manager" },
  { id: 4, name: "Priya Verma", profile: "Team Leader" },
  { id: 5, name: "Amit Patel", profile: "Senior Consultant" },
  { id: 6, name: "Neha Gupta", profile: "Coordinator" },
];

const PROFILES = [
  "Admin",
  "Business Executive",
  "Sales Manager",
  "Team Leader",
  "Senior Consultant",
  "Coordinator",
];

const INITIAL_NOTICES = [];

const ROWS_OPTIONS = [5, 10, 25, 50];

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return `${d.getDate().toString().padStart(2, "0")}-${d.toLocaleString("default", {
    month: "short",
  })}-${d.getFullYear().toString().slice(-2)}`;
}

export default function NoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showRowsDropdown, setShowRowsDropdown] = useState(false);
  const [showDownloadDropdown, setShowDownloadDropdown] = useState(false);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Panels
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Add Notice form
  const [addFromDate, setAddFromDate] = useState("");
  const [addToDate, setAddToDate] = useState("");
  const [addNotice, setAddNotice] = useState("");
  const [editingNotice, setEditingNotice] = useState(null);

  // Filter form (Updated to match image requirements)
  const [filterSource, setFilterSource] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterMobileExt, setFilterMobileExt] = useState("");
  const [filterDate, setFilterDate] = useState("");

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);

  const rowsDropdownRef = useRef(null);
  const downloadDropdownRef = useRef(null);
  const containerRef = useRef(null);

  const fetchNotices = async () => {
    try {
      const res = await api.get('/api/noticeboard');
      setNotices(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load notices');
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (rowsDropdownRef.current && !rowsDropdownRef.current.contains(event.target)) {
        setShowRowsDropdown(false);
      }
      if (
        downloadDropdownRef.current &&
        !downloadDropdownRef.current.contains(event.target)
      ) {
        setShowDownloadDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle Add / Edit submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addFromDate || !addToDate || !addNotice.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    if (new Date(addToDate) < new Date(addFromDate)) {
      toast.error("To Date cannot be before From Date");
      return;
    }

    try {
      const userStr = sessionStorage.getItem('user');
      const currentUser = userStr ? JSON.parse(userStr) : { name: 'Admin' };
      
      if (editingNotice) {
        await api.put(`/api/noticeboard/${editingNotice._id || editingNotice.id}`, {
          fromDate: addFromDate,
          toDate: addToDate,
          notice: addNotice
        });
        toast.success("Notice updated successfully");
      } else {
        await api.post('/api/noticeboard', {
          fromDate: addFromDate,
          toDate: addToDate,
          notice: addNotice,
          createdBy: currentUser.name || currentUser.username || "Admin"
        });
        toast.success("Notice added successfully");
      }
      fetchNotices();
      resetAddForm();
      setShowAddPanel(false);
    } catch (err) {
      toast.error("Error saving notice");
    }
  };

  const resetAddForm = () => {
    setAddFromDate("");
    setAddToDate("");
    setAddNotice("");
    setEditingNotice(null);
  };

  const openEditPanel = (notice) => {
    setEditingNotice(notice);
    setAddFromDate(notice.fromDate);
    setAddToDate(notice.toDate);
    setAddNotice(notice.notice);
    setShowFilterPanel(false);
    setShowAddPanel(true);
  };

  const handleDelete = (notice) => {
    setDeleteTarget(notice);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/noticeboard/${deleteTarget._id || deleteTarget.id}`);
      toast.success("Notice deleted");
      setDeleteTarget(null);
      fetchNotices();
    } catch (err) {
      toast.error("Failed to delete notice");
    }
  };

  // Fullscreen Handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Print Handler
  const handlePrint = () => {
    window.print();
  };

  // CSV Export Handler
  const exportToCSV = () => {
    if (filteredNotices.length === 0) {
      toast.error("No data available to export");
      return;
    }

    const headers = ["S.No", "From Date", "To Date", "Created By", "Notice Text"];
    const rows = filteredNotices.map((n, idx) => [
      idx + 1,
      n.fromDate,
      n.toDate,
      `"${n.createdBy}"`,
      `"${n.notice.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Notice_Board_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowDownloadDropdown(false);
    toast.success("CSV Exported successfully");
  };

  // Excel Export Handler
  const exportToExcel = () => {
    if (filteredNotices.length === 0) {
      toast.error("No data available to export");
      return;
    }

    let tableHTML = `
      <table border="1">
        <thead>
          <tr style="background-color: #1f375b; color: #ffffff;">
            <th>S.No</th>
            <th>From Date</th>
            <th>To Date</th>
            <th>Created By</th>
            <th>Notice</th>
          </tr>
        </thead>
        <tbody>
    `;

    filteredNotices.forEach((n, idx) => {
      tableHTML += `
        <tr>
          <td>${idx + 1}</td>
          <td>${n.fromDate}</td>
          <td>${n.toDate}</td>
          <td>${n.createdBy}</td>
          <td>${n.notice}</td>
        </tr>
      `;
    });

    tableHTML += `</tbody></table>`;

    const dataType = "application/vnd.ms-excel";
    const blob = new Blob([tableHTML], { type: dataType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Notice_Board_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setShowDownloadDropdown(false);
    toast.success("Excel Exported successfully");
  };

  // Apply filters + search
  const filteredNotices = notices.filter((n) => {
    const searchMatch =
      n.notice.toLowerCase().includes(search.toLowerCase()) ||
      n.createdBy.toLowerCase().includes(search.toLowerCase());

    const employeeMatch = filterEmployee ? n.createdBy === filterEmployee : true;

    const sourceMatch = filterSource
      ? n.notice.toLowerCase().includes(filterSource.toLowerCase())
      : true;

    const mobileExtMatch = filterMobileExt
      ? n.notice.toLowerCase().includes(filterMobileExt.toLowerCase())
      : true;

    const dateMatch = filterDate
      ? n.fromDate <= filterDate && n.toDate >= filterDate
      : true;

    return searchMatch && employeeMatch && sourceMatch && mobileExtMatch && dateMatch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredNotices.length / rowsPerPage));
  const paginatedNotices = filteredNotices.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const clearFilters = () => {
    setFilterSource("");
    setFilterEmployee("");
    setFilterMobileExt("");
    setFilterDate("");
    toast.success("Filters cleared");
  };

  const hasActiveFilters =
    filterSource || filterEmployee || filterMobileExt || filterDate;

  return (
    <div
      ref={containerRef}
      className={`w-full max-w-6xl mx-auto py-2 relative ${
        isFullscreen ? "bg-white p-6 overflow-y-auto h-screen max-w-none" : ""
      }`}
    >
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between mb-4 px-1 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1f375b] text-white flex items-center justify-center shadow-md">
            <ClipboardList size={18} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#1f375b] tracking-wide uppercase leading-none">
              Notice Board
            </h1>
            <p className="text-[11px] text-gray-400 font-medium">
              Internal announcements and alerts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setShowFilterPanel(!showFilterPanel);
              setShowAddPanel(false);
            }}
            className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer border ${
              showFilterPanel || hasActiveFilters
                ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500 shadow-amber-200"
                : "bg-white hover:bg-gray-50 text-[#1f375b] border-gray-200"
            }`}
          >
            <Filter size={14} />
            <span>Filter</span>
            {hasActiveFilters && (
              <span className="w-4 h-4 rounded-full bg-white text-amber-600 text-[9px] font-extrabold flex items-center justify-center">
                !
              </span>
            )}
          </button>

          <button
            onClick={() => {
              resetAddForm();
              setShowAddPanel(!showAddPanel);
              setShowFilterPanel(false);
            }}
            className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-[#1f375b] hover:bg-opacity-90 text-white shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA + SIDE PANELS */}
      <div className="flex gap-4 items-start">
        {/* MAIN TABLE CARD */}
        <div className="flex-1 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden min-w-0">
          {/* Card Sub-header */}
          <div className="bg-gradient-to-r from-[#1f375b] to-[#2d5096] px-5 py-3 flex items-center justify-between print:bg-none print:text-black">
            <span className="text-sm font-bold text-white flex items-center gap-2 print:text-black">
              <ClipboardList size={16} className="text-blue-300 print:text-black" />
              Notice Board
            </span>
            <div className="flex items-center gap-2 text-white/60 print:hidden">
              {/* Fullscreen Trigger */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 hover:bg-white/10 rounded transition-colors cursor-pointer text-white"
                title={isFullscreen ? "Minimize" : "Expand"}
              >
                {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              {/* Print Trigger */}
              <button
                onClick={handlePrint}
                className="p-1.5 hover:bg-white/10 rounded transition-colors cursor-pointer text-white"
                title="Print"
              >
                <Printer size={14} />
              </button>

              {/* Download Trigger Dropdown */}
              <div className="relative" ref={downloadDropdownRef}>
                <button
                  onClick={() => setShowDownloadDropdown(!showDownloadDropdown)}
                  className="p-1.5 hover:bg-white/10 rounded transition-colors cursor-pointer text-white"
                  title="Download Data"
                >
                  <Download size={14} />
                </button>

                {showDownloadDropdown && (
                  <div className="absolute right-0 top-full mt-2 w-36 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-30 text-gray-700">
                    <button
                      onClick={exportToCSV}
                      className="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-gray-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <FileText size={14} className="text-blue-600" />
                      Export CSV
                    </button>
                    <button
                      onClick={exportToExcel}
                      className="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-gray-50 flex items-center gap-2 transition-colors cursor-pointer border-t border-gray-100"
                    >
                      <FileSpreadsheet size={14} className="text-green-600" />
                      Export Excel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Search + Rows Selector */}
          <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/40 print:hidden">
            <div className="relative w-full sm:w-72 max-w-sm">
              <input
                type="text"
                placeholder="Search for records..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white border border-gray-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-[#1f375b] text-gray-800 placeholder-gray-400 shadow-sm transition-colors"
              />
              <Search
                size={14}
                className="text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2"
              />
            </div>

            {/* Rows per page selector */}
            <div className="flex items-center gap-2 relative" ref={rowsDropdownRef}>
              <AlignJustify size={14} className="text-gray-400" />
              <button
                onClick={() => setShowRowsDropdown(!showRowsDropdown)}
                className="flex items-center gap-1.5 bg-white border border-gray-200 text-xs font-bold text-gray-700 px-3 py-1.5 rounded-lg shadow-sm hover:border-[#1f375b] hover:text-[#1f375b] transition-colors cursor-pointer"
              >
                {rowsPerPage} Rows
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-200 ${
                    showRowsDropdown ? "rotate-180" : ""
                  }`}
                />
              </button>
              {showRowsDropdown && (
                <div className="absolute right-0 top-full mt-1 w-28 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-20">
                  {ROWS_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setRowsPerPage(opt);
                        setCurrentPage(1);
                        setShowRowsDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                        rowsPerPage === opt
                          ? "bg-[#1f375b] text-white"
                          : "hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      {opt} Rows
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="text-left px-5 py-3 text-[11px] font-extrabold text-gray-500 uppercase tracking-wider w-10">
                    S.No.
                  </th>
                  <th className="text-left px-3 py-3 text-[11px] font-extrabold text-gray-500 uppercase tracking-wider w-20">
                    Date
                  </th>
                  <th className="text-left px-3 py-3 text-[11px] font-extrabold text-gray-500 uppercase tracking-wider w-20">
                    Created By
                  </th>
                  <th className="text-left px-3 py-3 text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">
                    Notice
                  </th>
                  <th className="text-right px-5 py-3 text-[11px] font-extrabold text-gray-500 uppercase tracking-wider w-16 print:hidden">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedNotices.length > 0 ? (
                  paginatedNotices.map((notice, idx) => (
                    <tr
                      key={notice._id || notice.id}
                      className="hover:bg-blue-50/20 transition-colors group"
                    >
                      <td className="px-5 py-3.5 text-gray-500 font-semibold align-top">
                        {(currentPage - 1) * rowsPerPage + idx + 1}
                      </td>
                      <td className="px-3 py-3.5 text-gray-600 align-top min-w-[70px]">
                        <div className="font-semibold">{formatDate(notice.fromDate)}</div>
                        {notice.toDate !== notice.fromDate && (
                          <div className="text-gray-400 text-[10px] mt-0.5">
                            {formatDate(notice.toDate)}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-[#1f375b] text-white flex items-center justify-center font-bold text-[9px] flex-shrink-0">
                            {notice.createdBy.charAt(0)}
                          </div>
                          <span className="text-gray-700 font-semibold">
                            {notice.createdBy}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 align-top max-w-xs md:max-w-md lg:max-w-lg">
                        <p className="text-gray-700 leading-relaxed text-[12px]">
                          {notice.notice}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-right align-top print:hidden">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditPanel(notice)}
                            className="p-1.5 bg-blue-50 hover:bg-[#1f375b] text-[#1f375b] hover:text-white rounded-lg transition-all cursor-pointer"
                            title="Edit notice"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(notice)}
                            className="p-1.5 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all cursor-pointer"
                            title="Delete notice"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-16 text-gray-400">
                      <ClipboardList
                        size={36}
                        className="mx-auto mb-2 text-gray-200"
                      />
                      <p className="text-sm font-semibold text-gray-400">
                        No notices found
                      </p>
                      <p className="text-xs text-gray-300">
                        {hasActiveFilters
                          ? "Try clearing filters"
                          : "Click 'Add' to create your first notice"}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER / PAGINATION */}
          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/40 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <p className="text-[11px] text-gray-400 font-medium">
              Showing{" "}
              {filteredNotices.length === 0
                ? 0
                : (currentPage - 1) * rowsPerPage + 1}{" "}
              to {Math.min(currentPage * rowsPerPage, filteredNotices.length)} of{" "}
              {filteredNotices.length} entries
            </p>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-7 h-7 rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-[#1f375b] hover:text-white hover:border-[#1f375b] flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer border ${
                    currentPage === page
                      ? "bg-[#1f375b] text-white border-[#1f375b] shadow-md"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="w-7 h-7 rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-[#1f375b] hover:text-white hover:border-[#1f375b] flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────── FILTER PANEL (UPDATED AS PER IMAGE DESIGN) ─────────────────────────────── */}
        {showFilterPanel && (
          <div className="w-80 flex-shrink-0 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden self-start print:hidden">
            {/* Header */}
            <div className="px-5 pt-4 pb-3 flex items-start justify-between border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-[#1f375b]">
                  Filter Call Logs
                </h3>
                <p className="text-xs text-gray-400 mt-0.5 font-medium">
                  Narrow down your results
                </p>
              </div>
              <button
                onClick={() => setShowFilterPanel(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Source Field */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Source
                </label>
                <input
                  type="text"
                  placeholder="Extension"
                  value={filterSource}
                  onChange={(e) => {
                    setFilterSource(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#1f375b] shadow-sm placeholder-gray-300"
                />
              </div>

              {/* Employee Field */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Employee
                </label>
                <div className="relative">
                  <select
                    value={filterEmployee}
                    onChange={(e) => {
                      setFilterEmployee(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#1f375b] appearance-none cursor-pointer shadow-sm"
                  >
                    <option value="">All Employees</option>
                    {EMPLOYEES.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Mobile / Extension Field */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Mobile / Extension
                </label>
                <input
                  type="text"
                  placeholder="Enter number"
                  value={filterMobileExt}
                  onChange={(e) => {
                    setFilterMobileExt(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#1f375b] shadow-sm placeholder-gray-300"
                />
              </div>

              {/* Date Field */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => {
                      setFilterDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#1f375b] shadow-sm cursor-pointer"
                  />
                </div>
              </div>

              {/* Action Buttons as per image */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFilterPanel(false);
                    toast.success(
                      hasActiveFilters
                        ? `Filter applied — ${filteredNotices.length} result(s)`
                        : "No filter applied"
                    );
                  }}
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#1f375b] hover:bg-opacity-90 text-white shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────── ADD / EDIT PANEL (right side) ─────────────────────────────── */}
        {showAddPanel && (
          <div className="w-80 flex-shrink-0 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden self-start print:hidden">
            <div className="bg-gradient-to-r from-[#1f375b] to-[#2d5096] px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardList size={16} className="text-blue-300" />
                <span className="text-sm font-bold text-white">
                  {editingNotice ? "Edit Notice" : "Add Notice"}
                </span>
              </div>
              <button
                onClick={() => {
                  setShowAddPanel(false);
                  resetAddForm();
                }}
                className="p-1 hover:bg-white/20 rounded-full text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
              {/* From Date */}
              <div>
                <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                  From Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={addFromDate}
                  onChange={(e) => setAddFromDate(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1f375b] shadow-sm cursor-pointer"
                  required
                />
              </div>

              {/* To Date */}
              <div>
                <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                  To Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={addToDate}
                  onChange={(e) => setAddToDate(e.target.value)}
                  min={addFromDate || undefined}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1f375b] shadow-sm cursor-pointer"
                  required
                />
              </div>

              {/* Notice Text */}
              <div>
                <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                  Notice <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={addNotice}
                  onChange={(e) => setAddNotice(e.target.value)}
                  placeholder="Start typing here..."
                  rows={5}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 outline-none focus:border-[#1f375b] shadow-sm resize-none placeholder-gray-300"
                  required
                />
                <p className="text-[10px] text-gray-400 text-right mt-0.5">
                  {addNotice.length} chars
                </p>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPanel(false);
                    resetAddForm();
                  }}
                  className="flex-1 py-2.5 text-xs font-bold rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-xs font-bold rounded-xl bg-[#1f375b] hover:bg-opacity-90 text-white shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  {editingNotice ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* ─────── DELETE CONFIRMATION MODAL ─────── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 max-w-sm w-full mx-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-500 mb-4">
                <Trash2 size={26} />
              </div>
              <h3 className="text-base font-bold text-gray-800 mb-1.5">
                Delete Notice?
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6 max-w-xs">
                Are you sure you want to delete this notice? This action cannot be
                undone.
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-[11px] text-gray-600 text-left w-full mb-6 line-clamp-2 leading-relaxed">
                "{deleteTarget.notice.substring(0, 120)}..."
              </div>
              <div className="flex items-center gap-3 w-full">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-semibold text-white shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}