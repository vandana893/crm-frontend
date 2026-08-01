import React, { useState, useRef } from 'react';
import { ArrowLeft, ChevronDown, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import CustomDropdown from '../../components/CustomDropdown';

const MenuButton = ({ label, options, onAction }) => {
  return (
    <div className="relative group">
      <button className="text-[#1f375b] font-medium text-sm px-4 py-1 hover:bg-gray-200 transition-colors flex items-center">
        {label} <ChevronDown size={14} className="ml-1" />
      </button>
      <div className="absolute top-full left-0 pt-1 w-36 hidden group-hover:block z-50">
        <div className="bg-[#1f375b] text-white shadow-lg rounded-sm py-1 border border-[#112440]">
          {options.map((opt, idx) => (
            <div 
              key={idx}
              onClick={() => onAction(opt.toUpperCase().replace(' ', '_'))}
              className="px-4 py-2 text-white text-xs cursor-pointer hover:bg-[#112440] transition-colors"
            >
              {opt}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function EditLeadDisposedView({ leadData, onBack }) {
  const [isCallsModalOpen, setIsCallsModalOpen] = useState(false);
  const [modalState, setModalState] = useState({ isOpen: false, type: null });

  // Form State
  const [editForm, setEditForm] = useState({
    clientName: leadData?.client || '',
    mobile: leadData?.mobile || '',
    email: leadData?.email || '',
    response: leadData?.response || 'New',
    callbackDate: leadData?.callback || '',
    comment: leadData?.comment || '',
    fatherName: leadData?.fatherName !== '-' ? leadData?.fatherName : '',
    state: leadData?.state !== '-' ? leadData?.state : '',
    city: leadData?.city !== '-' ? leadData?.city : '',
    address: leadData?.address !== '-' ? leadData?.address : '',
    segment: leadData?.segment !== '-' ? leadData?.segment : '',
    investment: leadData?.investment !== '-' ? leadData?.investment : '',
    profile: leadData?.profile !== '-' ? leadData?.profile : '',
    experience: leadData?.experience !== '-' ? leadData?.experience : '',
    panNumber: '',
    dob: '',
    gstin: '',
    altMobile: '',
  });

  // Transfer Modal State
  const [transferProfile, setTransferProfile] = useState('');
  const [transferEmployee, setTransferEmployee] = useState('');
  const [transferResponse, setTransferResponse] = useState('');
  const [transferSource, setTransferSource] = useState('');

  // File input refs
  const aadhaarRef = useRef(null);
  const panRef = useRef(null);
  const brokerageRef = useRef(null);
  const documentRef = useRef(null); // For the Document Upload Modal

  const [files, setFiles] = useState({
    aadhaar: null,
    pan: null,
    brokerage: null,
    document: null
  });

  const handleFileChange = (e, type) => {
    if (e.target.files && e.target.files[0]) {
      setFiles({ ...files, [type]: e.target.files[0].name });
    }
  };

  const handleChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      // Import the api instance dynamically or ensure it's available. Assuming api is imported globally or passed.
      // Wait, we need to import api from api.js if it's not imported. We will add the import at the top if missing.
      const payload = {
        clientName: editForm.clientName,
        mobile: editForm.mobile,
        email: editForm.email,
        response: editForm.response,
        callbackDate: editForm.callbackDate || undefined,
        comment: editForm.comment,
        fatherName: editForm.fatherName,
        state: editForm.state,
        city: editForm.city,
        address: editForm.address,
        segment: editForm.segment,
        profile: editForm.profile,
        experience: editForm.experience,
        investment: editForm.investment,
      };
      
      const { default: api } = await import('../../api');
      await api.put(`/api/leads/${leadData.id}`, payload);
      toast.success('Lead updated successfully via API');
      onBack();
    } catch (err) {
      toast.error('Failed to update lead');
    }
  };

  const handleToolbarAction = (action) => {
    const validModals = [
      'TRADE_ADD', 'TRADE_VIEW', 'SMS_SEND', 'SMS_OTHER', 'SMS_LOGS',
      'EMAIL_SEND', 'EMAIL_OTHER', 'EMAIL_LOGS', 'BROKERAGE_ADD', 'BROKERAGE_VIEW', 
      'UPLOAD_DOCUMENT', 'OPEN_ACCOUNT', 'COMMENT', 'STORY'
    ];
    if (validModals.includes(action)) {
      setModalState({ isOpen: true, type: action });
    } else if (action === 'DOCUMENTS') {
      setModalState({ isOpen: true, type: 'UPLOAD_DOCUMENT' });
    } else {
      toast.success(`${action} action triggered`, { style: { background: '#1f375b', color: '#fff' } });
    }
  };

  return (
    <div className="bg-white min-h-screen relative">
      
      {/* Calls Modal */}
      {isCallsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f375b]/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[900px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="text-[#1f375b] font-semibold text-lg">Callings</h3>
              <button onClick={() => setIsCallsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
            </div>
            <div className="px-6 py-6">
              <div className="min-h-[250px] border border-gray-200 rounded-sm overflow-hidden">
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-[#1f375b] text-white">
                    <tr>
                      <th className="py-2.5 px-3 font-medium">S.No.</th>
                      <th className="py-2.5 px-3 font-medium">Date</th>
                      <th className="py-2.5 px-3 font-medium">Name</th>
                      <th className="py-2.5 px-3 font-medium">Source</th>
                      <th className="py-2.5 px-3 font-medium">Destination</th>
                      <th className="py-2.5 px-3 font-medium">Duration</th>
                      <th className="py-2.5 px-3 font-medium">Type</th>
                      <th className="py-2.5 px-3 font-medium">Unique Id</th>
                      <th className="py-2.5 px-3 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody></tbody>
                </table>
              </div>
            </div>
            <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
              <button onClick={() => setIsCallsModalOpen(false)} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Modals */}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f375b]/40 backdrop-blur-sm transition-opacity">
          
          {/* EMAIL VALIDATION MODAL */}
          {modalState.type === 'EMAIL_SEND' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[350px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30 items-center justify-center p-8">
              <h3 className="text-[#1f375b] font-medium text-lg mb-6 text-center">Please fill valid email id</h3>
              <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-10 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">OK</button>
            </div>
          )}

          {/* EMAIL OTHER NUMBER MODAL */}
          {modalState.type === 'EMAIL_OTHER' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[500px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Email Template</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-8 py-8">
                <div className="grid grid-cols-4 gap-y-6 items-center">
                  <div className="col-span-1 text-sm text-gray-700 font-medium">Email</div>
                  <div className="col-span-3 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Template</div>
                  <div className="col-span-3 border-b border-gray-400 flex items-center justify-between">
                    <select className="w-full bg-transparent outline-none text-sm pb-1 appearance-none text-gray-700"><option>Select</option></select>
                    <span className="text-[10px] text-gray-400 pb-1">▼</span>
                  </div>
                  
                  <div className="col-span-4 mt-4">
                    <div className="border-b border-gray-300 w-full mb-8"></div>
                    <div className="border-b border-gray-300 w-full"></div>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end gap-3 bg-gray-50 border-t border-gray-200">
                <button className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">SEND</button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* EMAIL LOGS MODAL */}
          {modalState.type === 'EMAIL_LOGS' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[700px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Email Logs</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-6 py-6">
                <div className="border border-gray-200 rounded-sm overflow-hidden">
                  <table className="w-full text-left text-xs text-gray-700 border-collapse">
                    <thead className="bg-[#1f375b] text-white border-b border-gray-400">
                      <tr>
                        <th className="py-2.5 px-3 font-medium w-1/3">Date & Time</th>
                        <th className="py-2.5 px-3 font-medium">Message</th>
                      </tr>
                    </thead>
                    <tbody></tbody>
                  </table>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* UPLOAD DOCUMENT MODAL */}
          {modalState.type === 'UPLOAD_DOCUMENT' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[500px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center relative">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Upload Document</h3>
                <button className="bg-[#1f375b] text-white px-4 py-1.5 rounded-sm text-xs hover:bg-[#112440] transition-colors shadow-sm absolute right-16">Download</button>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              
              <div className="px-8 py-6">
                <div className="grid grid-cols-4 gap-y-5 items-center mb-6">
                  <div className="col-span-1 text-sm text-gray-700 font-medium">Name</div>
                  <div className="col-span-3 border-b border-gray-300"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-700" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700 font-medium">Document</div>
                  <div className="col-span-3 border-b border-gray-300 flex items-center gap-2 pb-1">
                    <input type="file" ref={documentRef} className="hidden" onChange={(e) => handleFileChange(e, 'document')} />
                    <button onClick={() => documentRef.current?.click()} className="bg-gray-100 border border-gray-300 px-3 py-1 rounded-sm text-xs text-gray-700 shadow-sm hover:bg-gray-200">Choose File</button>
                    <span className="text-xs text-gray-500">{files.document || 'No file chosen'}</span>
                  </div>
                </div>

                <div className="flex justify-center mb-6">
                  <button className="bg-[#1f375b] text-white px-10 py-1.5 rounded-sm text-sm font-medium hover:bg-[#112440] transition-colors shadow-sm">Upload</button>
                </div>

                <div className="border border-gray-200 rounded-sm overflow-hidden">
                  <table className="w-full text-left text-xs text-gray-700 border-collapse">
                    <thead className="bg-[#1f375b] text-white">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">S.No.</th>
                        <th className="py-2.5 px-3 font-medium">Name</th>
                        <th className="py-2.5 px-3 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody></tbody>
                  </table>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* TRADE ADD MODAL */}
          {modalState.type === 'TRADE_ADD' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[450px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Add Trade</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-8 py-6">
                <div className="grid grid-cols-3 gap-y-5 items-center">
                  <div className="col-span-1 text-sm text-gray-700 font-medium">Script</div>
                  <div className="col-span-2 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Lot Size</div>
                  <div className="col-span-2 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Number Of Lot</div>
                  <div className="col-span-2 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Number of Share</div>
                  <div className="col-span-2 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 flex items-center gap-2">
                    <input type="radio" name="trade_type" id="buy" className="accent-gray-600" defaultChecked /><label htmlFor="buy" className="text-sm text-gray-700">Buy</label>
                  </div>
                  <div className="col-span-2 flex items-center gap-2">
                    <input type="radio" name="trade_type" id="sell" className="accent-gray-600" /><label htmlFor="sell" className="text-sm text-gray-700">Sell</label>
                  </div>
                  
                  <div className="col-span-1 text-sm text-gray-700 mt-2">Entry Price</div>
                  <div className="col-span-2 border-b border-gray-400 mt-2"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Close Price</div>
                  <div className="col-span-2 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end gap-3 bg-gray-50 border-t border-gray-200">
                <button className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">SAVE</button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* TRADE VIEW / BROKERAGE VIEW MODAL */}
          {(modalState.type === 'TRADE_VIEW' || modalState.type === 'BROKERAGE_VIEW') && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[800px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Previous Trades</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-6 py-6">
                <div className="border border-gray-200 rounded-sm overflow-hidden">
                  <table className="w-full text-left text-xs text-gray-700 border-collapse">
                    <thead className="bg-[#1f375b] text-white border-b border-gray-400">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">#</th>
                        <th className="py-2.5 px-3 font-medium">Date</th>
                        <th className="py-2.5 px-3 font-medium">Script</th>
                        <th className="py-2.5 px-3 font-medium">Lot Size/Lots</th>
                        <th className="py-2.5 px-3 font-medium">Shares</th>
                        <th className="py-2.5 px-3 font-medium">Type</th>
                        <th className="py-2.5 px-3 font-medium">Entry Price</th>
                        <th className="py-2.5 px-3 font-medium">Close Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white hover:bg-gray-50 border-b border-gray-200 transition-colors">
                        <td className="py-3 px-3">1</td>
                        <td className="py-3 px-3">2026-07-21 09:01:54</td>
                        <td className="py-3 px-3"></td>
                        <td className="py-3 px-3">0/0</td>
                        <td className="py-3 px-3">0</td>
                        <td className="py-3 px-3">BUY</td>
                        <td className="py-3 px-3">0.00</td>
                        <td className="py-3 px-3">0.00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* SMS SEND MODAL (without mobile) */}
          {modalState.type === 'SMS_SEND' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[500px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">SMS Template</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-8 py-8">
                <div className="grid grid-cols-4 gap-y-6 items-center">
                  <div className="col-span-1 text-sm text-gray-700">Template</div>
                  <div className="col-span-3 border-b border-gray-400 flex items-center justify-between">
                    <select className="w-full bg-transparent outline-none text-sm pb-1 appearance-none text-gray-700"><option>Select</option></select>
                    <span className="text-[10px] text-gray-400 pb-1">▼</span>
                  </div>
                  
                  <div className="col-span-4 mt-4">
                    <div className="border-b border-gray-300 w-full mb-8"></div>
                    <div className="border-b border-gray-300 w-full"></div>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end gap-3 bg-gray-50 border-t border-gray-200">
                <button className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">SEND</button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* SMS OTHER NUMBER & SMS LOGS MODAL (with mobile) */}
          {(modalState.type === 'SMS_OTHER' || modalState.type === 'SMS_LOGS') && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[500px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">SMS Template</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-8 py-8">
                <div className="grid grid-cols-4 gap-y-6 items-center">
                  <div className="col-span-1 text-sm text-gray-700">Mobile</div>
                  <div className="col-span-3 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Template</div>
                  <div className="col-span-3 border-b border-gray-400 flex items-center justify-between">
                    <select className="w-full bg-transparent outline-none text-sm pb-1 appearance-none text-gray-700"><option>Select</option></select>
                    <span className="text-[10px] text-gray-400 pb-1">▼</span>
                  </div>
                  
                  <div className="col-span-4 mt-4">
                    <div className="border-b border-gray-300 w-full mb-8"></div>
                    <div className="border-b border-gray-300 w-full"></div>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end gap-3 bg-gray-50 border-t border-gray-200">
                <button className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">SEND</button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* BROKERAGE ADD MODAL */}
          {modalState.type === 'BROKERAGE_ADD' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[450px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Add Brokrage</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-8 py-6">
                <div className="grid grid-cols-3 gap-y-6 items-center">
                  <div className="col-span-1 text-sm text-gray-700">Broker</div>
                  <div className="col-span-2 border-b border-gray-400 flex items-center justify-between">
                    <select className="w-full bg-transparent outline-none text-sm pb-1 appearance-none text-gray-700"><option>Select Broker</option></select>
                    <span className="text-[10px] text-gray-400 pb-1">▼</span>
                  </div>
                  
                  <div className="col-span-1 text-sm text-gray-700">Brokrage</div>
                  <div className="col-span-2 border-b border-gray-400"><input type="text" className="w-full bg-transparent outline-none text-sm pb-1" /></div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end gap-3 bg-gray-50 border-t border-gray-200">
                <button className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">SAVE</button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* OPEN ACCOUNT POPUP */}
          {modalState.type === 'OPEN_ACCOUNT' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[400px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg">Open Account</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-6 py-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 font-medium">Broker Name</label>
                    <input type="text" className="w-full border-b border-gray-300 text-sm pb-1 pt-1 outline-none text-gray-700" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-medium">Brokerage</label>
                    <input type="text" className="w-full border-b border-gray-300 text-sm pb-1 pt-1 outline-none text-gray-700" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-medium">Lead Response</label>
                    <select className="w-full border-b border-gray-300 text-sm pb-1 pt-1 outline-none bg-transparent text-gray-700">
                      <option>Busy</option><option>Switch Off</option><option>Not Reachable</option>
                      <option>Interested</option><option>Follow Up</option><option>Fund Pending</option>
                      <option>Fund Added</option><option>Trade Done</option><option>Call Back</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-8 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">OK</button>
              </div>
            </div>
          )}

          {/* COMMENT MODAL */}
          {modalState.type === 'COMMENT' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[800px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Conversation</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-6 py-6">
                <div className="border border-gray-200 rounded-sm overflow-hidden min-h-[150px]">
                  <table className="w-full text-left text-xs text-gray-700 border-collapse">
                    <thead className="bg-[#1f375b] text-white border-b border-gray-400">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">#</th>
                        <th className="py-2.5 px-3 font-medium">Date</th>
                        <th className="py-2.5 px-3 font-medium">Added By</th>
                        <th className="py-2.5 px-3 font-medium">Conversation</th>
                      </tr>
                    </thead>
                    <tbody></tbody>
                  </table>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* STORY MODAL */}
          {modalState.type === 'STORY' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[800px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Story</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-6 py-6">
                <div className="border border-gray-200 rounded-sm overflow-hidden">
                  <table className="w-full text-left text-xs text-gray-700 border-collapse">
                    <thead className="bg-[#1f375b] text-white border-b border-gray-400">
                      <tr>
                        <th className="py-2.5 px-3 font-medium w-1/4">Title</th>
                        <th className="py-2.5 px-3 font-medium w-1/2">Story</th>
                        <th className="py-2.5 px-3 font-medium w-1/4">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-white hover:bg-gray-50 border-b border-gray-200 transition-colors">
                        <td className="py-3 px-3">Auto Fetched</td>
                        <td className="py-3 px-3">By Sakshi Soni.</td>
                        <td className="py-3 px-3">21 May 26 07:22</td>
                      </tr>
                      <tr className="bg-gray-50 hover:bg-gray-100 border-b border-gray-200 transition-colors">
                        <td className="py-3 px-3">Lead Disposed</td>
                        <td className="py-3 px-3">By Sakshi Soni.</td>
                        <td className="py-3 px-3">21 May 26 12:00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end bg-gray-50 border-t border-gray-200">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm">CLOSE</button>
              </div>
            </div>
          )}

          {/* TRANSFER MODAL */}
          {modalState.type === 'TRANSFER' && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[550px] overflow-visible flex flex-col rounded-lg border border-[#1f375b]/30">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-[#1f375b] font-semibold text-lg tracking-wide">Lead Transfer</h3>
                <button onClick={() => setModalState({isOpen:false})} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>
              <div className="px-10 py-8">
                <div className="grid grid-cols-4 gap-y-6 items-center">
                  <div className="col-span-1 text-sm text-gray-700 font-medium">Profile</div>
                  <div className="col-span-3 border-b border-gray-300 pb-1 relative z-50">
                    <CustomDropdown label="Profile" options={['Admin', 'SBA', 'ARM', 'TL']} value={transferProfile} onChange={setTransferProfile} />
                  </div>
                  
                  <div className="col-span-1 text-sm text-gray-700 font-medium">Employee</div>
                  <div className="col-span-3 border-b border-gray-300 pb-1 relative z-40">
                    <CustomDropdown label="Employee" options={['Badal Pachore', 'Sakshi Soni', 'Rahul', 'Neha']} value={transferEmployee} onChange={setTransferEmployee} />
                  </div>

                  <div className="col-span-1 text-sm text-gray-700 font-medium">Response</div>
                  <div className="col-span-3 border-b border-gray-300 pb-1 relative z-30">
                    <CustomDropdown label="Not Intrested" options={['Call Back', 'Busy', 'Not Interested', 'Interested', 'Fund Added', 'Fund Pending', 'Follow Up', 'Not Reachable', 'Trade Done', 'Switch Off', 'New Lead']} value={transferResponse} onChange={setTransferResponse} />
                  </div>

                  <div className="col-span-1 text-sm text-gray-700 font-medium">Source</div>
                  <div className="col-span-3 border-b border-gray-300 pb-1 relative z-20">
                    <CustomDropdown label="Fresh Lead" options={['Premium Lead', 'HNI Lead', 'Web Lead', 'Fresh Lead', 'SEO', 'Pipeline', 'Fresh']} value={transferSource} onChange={setTransferSource} />
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 flex justify-end gap-3 bg-gray-50 border-t border-gray-200">
                <button className="bg-[#1f375b] text-white px-6 py-1.5 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm font-medium">TRANSFER</button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-white border border-[#1f375b] text-[#1f375b] px-6 py-1.5 rounded-sm text-sm hover:bg-gray-50 transition-colors shadow-sm font-medium">CLOSE</button>
              </div>
            </div>
          )}

          {/* DISPOSE & AC_ACTIVE MODAL */}
          {(modalState.type === 'DISPOSE' || modalState.type === 'AC_ACTIVE') && (
            <div className="bg-white shadow-2xl shadow-[#1f375b]/20 w-[400px] overflow-hidden flex flex-col rounded-lg border border-[#1f375b]/30 items-center justify-center p-8">
              <div className="w-16 h-16 border-4 border-[#1f375b] rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl text-[#1f375b] font-bold">!</span>
              </div>
              <h3 className="text-[#1f375b] font-bold text-2xl mb-3 text-center">Are you sure?</h3>
              <p className="text-gray-600 mb-8 text-center text-sm">
                {modalState.type === 'DISPOSE' ? 'Lead will be disposed!!!' : 'Lead will be activated!!!'}
              </p>
              <div className="flex gap-4">
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#1f375b] text-white px-6 py-2 rounded-sm text-sm hover:bg-[#112440] transition-colors shadow-sm font-medium">
                  {modalState.type === 'DISPOSE' ? 'Yes, dispose it!' : 'Yes, activate it!'}
                </button>
                <button onClick={() => setModalState({isOpen:false})} className="bg-[#e0e0e0] text-gray-800 px-6 py-2 rounded-sm text-sm hover:bg-[#d0d0d0] transition-colors shadow-sm font-medium border border-gray-300">
                  Cancel
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Top Header Actions */}
      <div className="flex justify-between items-center mb-4 bg-[#1f375b] p-3 text-white shadow-sm">
        <h1 className="text-lg tracking-wide uppercase font-semibold">
          EDIT LEAD [{leadData?.id || '0000'}]
        </h1>
        <div className="flex gap-2">
          <button onClick={() => setModalState({isOpen: true, type: 'AC_ACTIVE'})} className="bg-yellow-500 text-white px-4 py-1 text-xs font-semibold shadow hover:bg-yellow-600 transition-colors rounded-sm">A/c Active</button>
          <button onClick={() => setModalState({isOpen: true, type: 'TRANSFER'})} className="bg-white text-[#1f375b] px-4 py-1 text-xs font-semibold shadow hover:bg-gray-100 transition-colors rounded-sm">Transfer</button>
          <button onClick={() => setModalState({isOpen: true, type: 'DISPOSE'})} className="bg-white text-[#1f375b] px-4 py-1 text-xs font-semibold shadow hover:bg-gray-100 transition-colors rounded-sm">Dispose</button>
        </div>
      </div>

      {/* Main Content Area inside professional background */}
      <div className="bg-[#f8f9fa] p-4 mx-4 mb-8 min-h-[600px] rounded-lg shadow-inner">
        
        {/* Toolbar */}
        <div className="flex justify-between items-center bg-white p-1.5 mb-6 border border-gray-200 rounded-md shadow-sm">
          <div className="flex items-center gap-1">
            <button onClick={onBack} className="bg-[#1f375b] text-white px-3 py-1.5 rounded-sm hover:bg-[#112440] transition-colors shadow-sm flex items-center justify-center">
              <ArrowLeft size={14} />
            </button>
            <MenuButton label="SMS" options={['Send', 'Other Number', 'Logs']} onAction={(opt) => handleToolbarAction('SMS_' + opt)} />
            <MenuButton label="Email" options={['Send', 'Logs']} onAction={(opt) => handleToolbarAction('EMAIL_' + opt)} />
            <button onClick={() => handleToolbarAction('DOCUMENTS')} className="text-[#1f375b] font-medium text-sm px-4 py-1 rounded-sm hover:bg-gray-100 transition-colors">
              Documents
            </button>
            <MenuButton label="Trade" options={['Add', 'View']} onAction={(opt) => handleToolbarAction('TRADE_' + opt)} />
            <MenuButton label="Brokrage" options={['Add', 'View']} onAction={(opt) => handleToolbarAction('BROKERAGE_' + opt)} />
            <button onClick={() => setIsCallsModalOpen(true)} className="text-[#1f375b] font-medium text-sm px-4 py-1 rounded-sm hover:bg-gray-100 transition-colors">
              Calls
            </button>
            <button onClick={() => handleToolbarAction('COMMENT')} className="text-[#1f375b] font-medium text-sm px-4 py-1 rounded-sm hover:bg-gray-100 transition-colors">
              Comment
            </button>
            <button onClick={() => handleToolbarAction('STORY')} className="text-[#1f375b] font-medium text-sm px-4 py-1 rounded-sm hover:bg-gray-100 transition-colors">
              Story
            </button>
          </div>
          <div className="flex items-center gap-4 px-2">
            <Phone size={18} className="text-[#1f375b] cursor-pointer hover:scale-110 transition-transform" />
            <button className="bg-[#1f375b] text-white px-3 py-1 rounded-sm hover:bg-[#112440] transition-colors flex items-center justify-center shadow-sm">
              <ChevronDown size={14} />
            </button>
          </div>
        </div>

        {/* Lead Owner Banner */}
        <div className="bg-[#e1f0fa] p-2.5 mb-6 rounded-md border border-[#bce8f1] flex justify-between items-center px-4 shadow-sm">
          <span className="text-sm text-[#31708f] font-semibold tracking-wide">
            Lead Owner : {leadData?.owner || 'Badal Pachore'}
          </span>
          <span className="text-xs font-medium text-gray-700 bg-white px-3 py-1 rounded-sm border border-gray-300 shadow-sm">
            Team : 
          </span>
        </div>

        {/* Details Section Card */}
        <div className="bg-white rounded-lg shadow-sm border border-[#1f375b]/10 p-6 mb-6">
          <h2 className="text-[#1f375b] font-semibold text-base mb-6 pb-2 border-b border-gray-100">Lead Details</h2>
          
          {/* Row 1 & 2: Basic Info */}
          <div className="grid grid-cols-3 gap-y-6 gap-x-12 mb-2">
            <div className="border-b border-gray-300 pb-1">
              <input name="clientName" value={editForm.clientName} onChange={handleChange} className="w-full text-gray-800 text-sm font-medium bg-transparent outline-none" placeholder="CLIENT NAME" />
            </div>
            <div className="border-b border-gray-300 pb-1">
              <input name="mobile" value={editForm.mobile} onChange={handleChange} className="w-full text-gray-600 text-sm bg-transparent outline-none" placeholder="0000000000" />
            </div>
            <div className="border-b border-gray-300 pb-1">
              <input name="email" value={editForm.email} onChange={handleChange} className="w-full text-gray-500 text-sm bg-transparent outline-none" placeholder="Email" />
            </div>

            <div className="border-b border-gray-300 pb-1 relative z-40">
              <CustomDropdown 
                label="Select Response"
                options={['Not Intrested', 'Busy', 'Switch Off', 'Not Reachable', 'Interested', 'Follow Up', 'Fund Pending', 'Fund Added', 'Trade Done', 'Call Back']}
                value={editForm.response}
                onChange={(val) => setEditForm({ ...editForm, response: val })}
              />
            </div>
            <div className="border-b border-gray-300 pb-1">
              <input type="text" name="callbackDate" value={editForm.callbackDate} onChange={handleChange} placeholder="Callback" className="w-full bg-transparent outline-none text-sm text-gray-600" />
            </div>
            <div className="border-b border-gray-300 pb-1 relative">
              <input type="text" name="comment" value={editForm.comment} onChange={handleChange} placeholder="Comment here..." className="w-full bg-transparent outline-none text-sm text-gray-600" />
            </div>
          </div>
          <div className="flex justify-end mb-8 mt-4">
            <button className="bg-[#1f375b] text-white px-8 py-1.5 rounded-sm text-xs font-medium hover:bg-[#112440] transition-colors shadow-sm">More Details</button>
          </div>

          <div className="border-b border-gray-100 mb-8"></div>

          {/* Row 3+: Extended Form Grid */}
          <div className="grid grid-cols-4 gap-y-8 gap-x-10">
            {/* Left Column */}
            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Father's Name*</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="fatherName" value={editForm.fatherName} onChange={handleChange} placeholder="Father's Name" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>
            
            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">State*</div>
            <div className="col-span-1 border-b border-gray-300">
              <select name="state" value={editForm.state} onChange={handleChange} className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500">
                <option value="">Select</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option><option value="Arunachal Pradesh">Arunachal Pradesh</option><option value="Assam">Assam</option><option value="Bihar">Bihar</option><option value="Chhattisgarh">Chhattisgarh</option>
                <option value="Goa">Goa</option><option value="Gujarat">Gujarat</option><option value="Haryana">Haryana</option><option value="Himachal Pradesh">Himachal Pradesh</option><option value="Jharkhand">Jharkhand</option>
                <option value="Karnataka">Karnataka</option><option value="Kerala">Kerala</option><option value="Madhya Pradesh">Madhya Pradesh</option><option value="Maharashtra">Maharashtra</option><option value="Manipur">Manipur</option>
                <option value="Meghalaya">Meghalaya</option><option value="Mizoram">Mizoram</option><option value="Nagaland">Nagaland</option><option value="Odisha">Odisha</option><option value="Punjab">Punjab</option>
                <option value="Rajasthan">Rajasthan</option><option value="Sikkim">Sikkim</option><option value="Tamil Nadu">Tamil Nadu</option><option value="Telangana">Telangana</option><option value="Tripura">Tripura</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option><option value="Uttarakhand">Uttarakhand</option><option value="West Bengal">West Bengal</option><option value="Delhi">Delhi</option>
              </select>
            </div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">City*</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="city" value={editForm.city} onChange={handleChange} placeholder="City" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Alternate Mobile</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="altMobile" value={editForm.altMobile} onChange={handleChange} placeholder="Alternate Mobile" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">PAN Number*</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="panNumber" value={editForm.panNumber} onChange={handleChange} placeholder="Pancard Number" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">DOB*</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="dob" value={editForm.dob} onChange={handleChange} placeholder="Date of Birth" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">GSTIN</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="gstin" value={editForm.gstin} onChange={handleChange} placeholder="GST Number" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Address*</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="address" value={editForm.address} onChange={handleChange} placeholder="Start typing here..." className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Segment</div>
            <div className="col-span-1 border-b border-gray-300"><input type="text" name="segment" value={editForm.segment} onChange={handleChange} className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500" /></div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Investment</div>
            <div className="col-span-1 border-b border-gray-300">
              <select name="investment" value={editForm.investment} onChange={handleChange} className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500">
                <option value="">Select</option>
                <option value="Below 50k">Below 50k</option>
                <option value="50k to 1 lac">50k to 1 lac</option>
                <option value="1 lac to 5 lac">1 lac to 5 lac</option>
                <option value="5 lac to 10 lac">5 lac to 10 lac</option>
                <option value="10 lac +">10 lac +</option>
              </select>
            </div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Profile</div>
            <div className="col-span-1 border-b border-gray-300">
              <select name="profile" value={editForm.profile} onChange={handleChange} className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500">
                <option value="">Select Profile</option>
                <option value="Trader">Trader</option><option value="Businessmen">Businessmen</option><option value="Student">Student</option>
                <option value="Investor">Investor</option><option value="Dabba Tracker">Dabba Tracker</option><option value="Fresher">Fresher</option>
              </select>
            </div>

            <div className="col-span-1 text-xs text-gray-700 font-medium pt-1">Experience</div>
            <div className="col-span-1 border-b border-gray-300">
              <select name="experience" value={editForm.experience} onChange={handleChange} className="w-full bg-transparent outline-none text-sm pb-1 text-gray-500">
                <option value="">Select Experience</option>
                <option value="Not Started">Not Started</option><option value="Fresher">Fresher</option><option value="Below 1 Year">Below 1 Year</option>
                <option value="1-5 Year">1-5 Year</option><option value="5-10 Year">5-10 Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Documents Section Card */}
        <div className="bg-white rounded-lg shadow-sm border border-[#1f375b]/10 p-6 mb-6">
          <h2 className="text-[#1f375b] font-semibold text-base mb-6 pb-2 border-b border-gray-100">Document Uploads</h2>
          <div className="w-2/3">
            <div className="grid grid-cols-2 gap-y-6 items-center">
              
              <input type="file" ref={aadhaarRef} className="hidden" onChange={(e) => handleFileChange(e, 'aadhaar')} />
              <input type="file" ref={panRef} className="hidden" onChange={(e) => handleFileChange(e, 'pan')} />
              <input type="file" ref={brokerageRef} className="hidden" onChange={(e) => handleFileChange(e, 'brokerage')} />

              <div className="text-sm text-gray-700 py-1 font-medium">Aadhaar Card</div>
              <div className="flex items-center gap-3">
                <button onClick={() => aadhaarRef.current?.click()} className="bg-white border border-[#1f375b]/30 px-4 py-1.5 rounded-sm text-xs text-[#1f375b] font-medium shadow-sm hover:bg-[#1f375b]/5 transition-colors">Choose File</button>
                <span className="text-xs text-gray-500">{files.aadhaar || 'No file chosen'}</span>
              </div>
              
              <div className="text-sm text-gray-700 py-1 font-medium">Pan Card</div>
              <div className="flex items-center gap-3">
                <button onClick={() => panRef.current?.click()} className="bg-white border border-[#1f375b]/30 px-4 py-1.5 rounded-sm text-xs text-[#1f375b] font-medium shadow-sm hover:bg-[#1f375b]/5 transition-colors">Choose File</button>
                <span className="text-xs text-gray-500">{files.pan || 'No file chosen'}</span>
              </div>

              <div className="text-sm text-gray-700 py-1 font-medium">Brokerage Confirmation</div>
              <div className="flex items-center gap-3">
                <button onClick={() => brokerageRef.current?.click()} className="bg-white border border-[#1f375b]/30 px-4 py-1.5 rounded-sm text-xs text-[#1f375b] font-medium shadow-sm hover:bg-[#1f375b]/5 transition-colors">Choose File</button>
                <span className="text-xs text-gray-500">{files.brokerage || 'No file chosen'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Broker and Fund Card */}
        <div className="bg-white rounded-lg shadow-sm border border-[#1f375b]/10 p-6 mb-8">
          <div className="grid grid-cols-2 gap-x-16">
            
            {/* Broker */}
            <div>
              <div className="flex items-center gap-4 mb-6 pb-2 border-b border-gray-100">
                <h2 className="text-[#1f375b] font-semibold text-base">Broker Details</h2>
                <button onClick={() => setModalState({isOpen: true, type: 'OPEN_ACCOUNT'})} className="bg-[#1f375b] text-white px-5 py-1.5 rounded-sm text-xs hover:bg-[#112440] transition-colors shadow-sm font-medium">Open Account</button>
              </div>
              
              <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                <div className="border-b border-gray-300">
                  <select className="w-full bg-transparent outline-none text-sm pb-1 text-gray-600"><option>Select Broker</option></select>
                </div>
                <div className="border-b border-gray-300">
                  <input type="text" placeholder="Application No." className="w-full bg-transparent outline-none text-sm pb-1 text-gray-600" />
                </div>
                
                <div className="border-b border-gray-300 mt-2">
                  <input type="text" placeholder="Client Id" className="w-full bg-transparent outline-none text-sm pb-1 text-gray-600" />
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center border border-[#1f375b]/30 rounded-sm overflow-hidden shadow-sm">
                    <div className="bg-[#1f375b] text-white text-xs px-3 py-1.5 font-medium">Brokrage</div>
                    <input type="text" defaultValue="0" className="w-16 text-center text-sm outline-none bg-white text-gray-700 font-medium" />
                  </div>
                  <select className="border border-[#1f375b]/30 text-sm px-3 py-1.5 outline-none rounded-sm bg-white text-gray-700 shadow-sm"><option>Lot</option></select>
                </div>
              </div>
            </div>

            {/* Fund */}
            <div>
              <h2 className="text-[#1f375b] font-semibold text-base mb-6 pb-2 border-b border-gray-100">Fund History</h2>
              <div className="border border-gray-200 rounded-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[#1f375b]">
                    <tr>
                      <th className="font-medium py-2.5 px-3">S.No.</th>
                      <th className="font-medium py-2.5 px-3">Account</th>
                      <th className="font-medium py-2.5 px-3">Fund</th>
                      <th className="font-medium py-2.5 px-3">Status</th>
                      <th className="font-medium py-2.5 px-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-6 pt-4 pb-4 border-t border-gray-200 mt-8">
          <button onClick={handleSave} className="bg-[#1f375b] text-white px-10 py-2 rounded-sm shadow hover:bg-[#112440] transition-colors font-medium">Save</button>
          <button onClick={handleSave} className="bg-[#1f375b] text-white px-10 py-2 rounded-sm shadow hover:bg-[#112440] transition-colors font-medium">Save & Next</button>
        </div>

      </div>
    </div>
  );
}
