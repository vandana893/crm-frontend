import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  UserPlus,
  Trash2,
  Pencil,
  X,
} from "lucide-react";
import api from "../../api";

const emptyBroker = {
  name: "",
};

const BrokerList = ({ onBack }) => {
  const [brokers, setBrokers] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState(emptyBroker);

  const [editId, setEditId] = useState(null);

  const [editName, setEditName] = useState("");

  const fetchBrokers = async () => {
    try {
      const res = await api.get('/api/configuration/brokers');
      setBrokers(res.data?.data || []);
    } catch (error) {
      toast.error("Failed to load brokers");
    }
  };

  useEffect(() => {
    fetchBrokers();
  }, []);

  // ===========================
  // Add Broker
  // ===========================

  const addBroker = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Broker Name is required");
      return;
    }

    try {
      const uniqueCode = "BRK-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      await api.post('/api/configuration/brokers', { name: form.name, code: uniqueCode });
      setForm(emptyBroker);
      setShowForm(false);
      toast.success("Broker Added Successfully");
      fetchBrokers();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to add broker");
    }
  };

  // ===========================
  // Delete
  // ===========================

  const deleteBroker = async (id) => {
    try {
      await api.delete(`/api/configuration/brokers/${id}`);
      toast.success("Broker Deleted");
      fetchBrokers();
    } catch (error) {
      toast.error("Failed to delete broker");
    }
  };

  // ===========================
  // Edit
  // ===========================

  const startEdit = (broker) => {
    setEditId(broker._id || broker.id);
    setEditName(broker.name);
  };

  const saveEdit = async (e) => {
    e.preventDefault();

    if (!editName.trim()) {
      toast.error("Broker Name is required");
      return;
    }

    try {
      await api.put(`/api/configuration/brokers/${editId}`, { name: editName });
      setEditId(null);
      toast.success("Broker Updated");
      fetchBrokers();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update broker");
    }
  };

  const cancelEdit = () => {
    setEditId(null);
  };

  return (
    <div className="w-full animate-in slide-in-from-right-8 fade-in duration-300 pb-12 relative">

      <div className="max-w-5xl mx-auto space-y-4">

        {/* Header */}

        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">

          <h2 className="text-sm font-bold tracking-widest uppercase text-[#1f375b]">
            BROKER
          </h2>

          <div className="flex items-center gap-3">

            <button
              onClick={() => setShowForm(true)}
              className="w-9 h-9 rounded-full bg-[#1f375b] hover:bg-[#16304d] flex items-center justify-center transition"
              title="Add Broker"
            >
              <UserPlus size={18} className="text-white" />
            </button>

            <button
              onClick={onBack}
              className="w-9 h-9 rounded-full border border-gray-400 hover:bg-gray-100 flex items-center justify-center transition"
              title="Back"
            >
              <ArrowLeft size={18} className="text-gray-800" />
            </button>

          </div>

        </div>

        {/* ================= ADD BROKER MODAL ================= */}

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">

            <form
              onSubmit={addBroker}
              className="w-[600px] bg-white rounded-lg shadow-2xl overflow-hidden"
            >

              {/* Header */}

              <div className="bg-[#1f375b] px-6 py-4">

                <h2 className="text-xl font-semibold text-white">
                  Add Broker
                </h2>

              </div>

              {/* Body */}

              <div className="px-8 py-8">

                <div className="grid grid-cols-[120px_1fr] items-center gap-6">

                  <label className="text-sm font-medium text-gray-600">
                    Name
                  </label>

                  <input
                    type="text"
                    placeholder="Enter Broker Name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                    className="border border-gray-300 rounded-md px-4 py-2.5 focus:border-[#1f375b] focus:outline-none"
                    autoFocus
                  />

                </div>

              </div>

              {/* Footer */}

              <div className="border-t bg-gray-50 px-8 py-4 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyBroker);
                  }}
                  className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-100"
                >
                  CLOSE
                </button>

                <button
                  type="submit"
                  className="px-6 py-2 rounded bg-[#1f375b] text-white hover:bg-[#16304d] text-sm"
                >
                  SAVE
                </button>

              </div>

            </form>

          </div>
        )}

        {/* ================= EDIT BROKER SIDE DRAWER ================= */}

        {editId && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black/30 backdrop-blur-xs">
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
                
                {/* Side Header */}
                <div className="bg-[#1f375b] px-6 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Edit Broker
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Update broker details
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
                <form id="edit-broker-form" onSubmit={saveEdit} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Broker Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                      placeholder="Enter broker name"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#1f375b]/20 focus:border-[#1f375b] outline-none"
                      autoFocus
                    />
                  </div>
                </form>

                {/* Side Footer */}
                <div className="border-t bg-gray-50 px-6 py-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-100"
                  >
                    CLOSE
                  </button>
                  <button
                    type="submit"
                    form="edit-broker-form"
                    className="px-6 py-2 rounded bg-[#1f375b] text-white hover:bg-[#16304d] text-sm"
                  >
                    UPDATE
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ================= TABLE ================= */}

        <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">

          <table className="w-full text-left border-collapse">

            <thead>

              <tr className="bg-gray-100 text-[#1f375b] text-sm">

                <th className="px-6 py-3 font-semibold w-20">#</th>

                <th className="px-6 py-3 font-semibold">
                  Name
                </th>

                <th className="px-6 py-3 font-semibold text-center w-32">
                  Action
                </th>

              </tr>

            </thead>

            <tbody>

              {brokers.length === 0 ? (

                <tr>

                  <td
                    colSpan="3"
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    No brokers found. Click the add icon to create one.
                  </td>

                </tr>

              ) : (

                brokers.map((broker, index) => (

                  <tr
                    key={broker._id || broker.id}
                    className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                  >

                    <td className="px-6 py-3 text-sm text-gray-600">
                      {index + 1}
                    </td>

                    <td className="px-6 py-3 text-sm text-gray-800">
                      {broker.name}
                    </td>

                    <td className="px-6 py-3">

                      <div className="flex justify-center gap-2">

                        <button
                          onClick={() => startEdit(broker)}
                          className="w-7 h-7 bg-green-500 rounded flex items-center justify-center hover:bg-green-600"
                        >
                          <Pencil
                            size={13}
                            className="text-white"
                          />
                        </button>

                        <button
                          onClick={() =>
                            deleteBroker(broker._id || broker.id)
                          }
                          className="w-7 h-7 bg-red-500 rounded flex items-center justify-center hover:bg-red-600"
                        >
                          <Trash2
                            size={13}
                            className="text-white"
                          />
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
  );
};

export default BrokerList;



