import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  UserPlus,
  Trash2,
  Paperclip,
  Pencil,
  X,
} from "lucide-react";
import api from '../../api';

const emptyForm = {
  title: "",
  type: "",
  template: "",
  mailFrom: "",
  attachment: null,
};

const TemplateList = ({ onBack }) => {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  // Side Card Edit States
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/api/configuration/templates');
      const fetched = res.data?.data || [];
      const mapped = fetched.map(t => ({
        ...t,
        title: t.name,
        template: t.content
      }));
      setTemplates(mapped);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch templates');
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "attachment") {
      setForm((prev) => ({
        ...prev,
        attachment: files[0] ? files[0].name : null,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const addTemplate = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        name: form.title,
        content: form.template,
        mailFrom: form.mailFrom,
        attachment: form.attachment
      };
      if (['SMS', 'Email', 'WhatsApp'].includes(form.type)) {
        payload.type = form.type;
      } else if (form.type) {
        payload.name = form.title + " (" + form.type + ")";
      }
      await api.post('/api/configuration/templates', payload);
      setForm(emptyForm);
      setShowForm(false);
      toast.success("Template Added Successfully");
      fetchTemplates();
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || error?.message || "Failed to add template");
    }
  };

  const deleteTemplate = async (id) => {
    try {
      await api.delete(`/api/configuration/templates/${id}`);
      toast.success("Template Deleted");
      fetchTemplates();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete template");
    }
  };

  // Open Edit Side Card
  const startEdit = (item) => {
    setEditId(item._id || item.id);
    setEditForm({
      title: item.title,
      type: item.type,
      template: item.template,
      mailFrom: item.mailFrom,
      attachment: item.attachment,
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: editForm.title,
        content: editForm.template,
        mailFrom: editForm.mailFrom,
        attachment: editForm.attachment
      };
      if (['SMS', 'Email', 'WhatsApp'].includes(editForm.type)) {
        payload.type = editForm.type;
      } else if (editForm.type) {
        payload.name = editForm.title + " (" + editForm.type + ")";
      }
      await api.put(`/api/configuration/templates/${editId}`, payload);
      setEditId(null);
      toast.success("Template Updated");
      fetchTemplates();
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || error?.message || "Failed to update template");
    }
  };

  const cancelEdit = () => setEditId(null);

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">
            Templates
          </h2>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowForm(true)}
              className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition"
            >
              <UserPlus size={18} className="text-white" />
            </button>

            <button
              onClick={onBack}
              className="w-9 h-9 rounded-full border hover:bg-gray-100 flex items-center justify-center"
            >
              <ArrowLeft size={18} />
            </button>
          </div>
        </div>

        {/* ===================== ADD TEMPLATE MODAL ===================== */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={addTemplate}
              className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
            >
              <div className="bg-[#1f375b] px-5 py-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Add Template
                  </h2>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Create a new email / sms template
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                  }}
                  className="text-white hover:bg-white/20 p-1.5 rounded-full transition"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Template Title
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder="Enter title"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Template Type
                  </label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  >
                    <option value="">Select Type</option>
                    <option>Email</option>
                    <option>SMS</option>
                    <option>Greetings</option>
                    <option>Tips</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Template Content
                  </label>
                  <textarea
                    rows={4}
                    name="template"
                    value={form.template}
                    onChange={handleChange}
                    required
                    placeholder="Write template here..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm resize-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                  />
                </div>
              </div>

              <div className="border-t bg-gray-50 px-5 py-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                  }}
                  className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ===================== EDIT SIDE CARD DRAWER ===================== */}
        {editId && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/30 backdrop-blur-xs">
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
                
                {/* Side Header */}
                <div className="bg-[#1f375b] px-5 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Edit Template
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Update template details
                    </p>
                  </div>
                  <button
                    onClick={cancelEdit}
                    className="text-white hover:bg-white/20 p-1.5 rounded-full transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Side Form Body */}
                <form id="edit-form" onSubmit={saveEdit} className="p-5 space-y-4 overflow-y-auto flex-1">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Title
                    </label>
                    <input
                      name="title"
                      value={editForm.title}
                      onChange={handleEditChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Type
                    </label>
                    <select
                      name="type"
                      value={editForm.type}
                      onChange={handleEditChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                    >
                      <option>Email</option>
                      <option>SMS</option>
                      <option>Greetings</option>
                      <option>Tips</option>
                      <option>WhatsApp</option>
                      <option>Push Notification</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Mail From
                    </label>
                    <input
                      name="mailFrom"
                      value={editForm.mailFrom}
                      onChange={handleEditChange}
                      placeholder="e.g. sender@domain.com"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Template Content
                    </label>
                    <textarea
                      rows={5}
                      name="template"
                      value={editForm.template}
                      onChange={handleEditChange}
                      required
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm resize-none focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                    />
                  </div>
                </form>

                {/* Side Footer */}
                <div className="border-t bg-gray-50 px-5 py-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-4 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    form="edit-form"
                    className="px-5 py-1.5 rounded-lg bg-[#1f375b] hover:bg-[#18304f] text-white text-xs font-medium"
                  >
                    Update Changes
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ===================== TABLE ===================== */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1f375b] text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-sm">#</th>
                  <th className="px-4 py-3 text-left text-sm">Title</th>
                  <th className="px-4 py-3 text-left text-sm">Type</th>
                  <th className="px-4 py-3 text-left text-sm">Template</th>
                  <th className="px-4 py-3 text-left text-sm">Mail From</th>
                  <th className="px-4 py-3 text-left text-sm">Attachment</th>
                  <th className="px-4 py-3 text-center text-sm">Action</th>
                </tr>
              </thead>

              <tbody>
                {templates.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-gray-400"
                    >
                      No Template Found
                    </td>
                  </tr>
                ) : (
                  templates.map((t, index) => (
                    <tr
                      key={t._id || t.id}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 font-medium">{t.title}</td>
                      <td className="px-4 py-3">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-[#1f375b] text-xs font-medium">
                          {t.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[250px] truncate">
                        {t.template}
                      </td>
                      <td className="px-4 py-3">{t.mailFrom || "-"}</td>
                      <td className="px-4 py-3">
                        {t.attachment ? (
                          <span className="flex items-center gap-2">
                            <Paperclip size={13} />
                            {t.attachment}
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => startEdit(t)}
                            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => deleteTemplate(t._id || t.id)}
                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateList;




