import React, { useState, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

const LeadUpload = () => {
  const navigate = useNavigate();

  // CSV Form State
  const [csvSource, setCsvSource] = useState('Select Source');
  const [csvEmployee, setCsvEmployee] = useState('Select Employee');
  const fileInputRef = useRef(null);
  const [csvCols, setCsvCols] = useState({
    mobile: '',
    name: '',
    email: '',
    city: '',
    address: '',
    segment: ''
  });

  // Paste Form State
  const [pasteSource, setPasteSource] = useState('Select Source');
  const [pasteEmployee, setPasteEmployee] = useState('Select Employee');
  const [pasteData, setPasteData] = useState('');

  const handleCSVUpload = () => {
    if (csvSource === 'Select Source') {
      toast.error('Please select a Lead Source');
      return;
    }
    if (csvEmployee === 'Select Employee') {
      toast.error('Please select an Employee');
      return;
    }
    if (!fileInputRef.current?.files?.length) {
      toast.error('Please select a CSV file to upload');
      return;
    }

    // Simulate API call
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1000)),
      {
        loading: 'Uploading CSV file...',
        success: 'Leads uploaded successfully from CSV!',
        error: 'Failed to upload leads.',
      }
    ).then(() => {
      // Reset form
      setCsvSource('Select Source');
      setCsvEmployee('Select Employee');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setCsvCols({ mobile: '', name: '', email: '', city: '', address: '', segment: '' });
    });
  };

  const handlePasteUpload = () => {
    if (pasteSource === 'Select Source') {
      toast.error('Please select a Lead Source');
      return;
    }
    if (pasteEmployee === 'Select Employee') {
      toast.error('Please select an Employee');
      return;
    }
    if (!pasteData.trim()) {
      toast.error('Please paste mobile numbers to upload');
      return;
    }

    // Simulate API call
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1000)),
      {
        loading: 'Processing pasted leads...',
        success: 'Leads uploaded successfully from pasted data!',
        error: 'Failed to upload leads.',
      }
    ).then(() => {
      // Reset form
      setPasteSource('Select Source');
      setPasteEmployee('Select Employee');
      setPasteData('');
    });
  };

  return (
    <div className="max-w-7xl mx-auto pb-12 relative">
      <Toaster position="top-right" />
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-medium text-gray-700 uppercase tracking-wide">UPLOAD LEAD</h1>
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Upload Forms */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* CSV File Upload Box */}
          <div className="bg-white border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-[#1f375b] px-5 py-3">
              <h3 className="text-sm font-semibold text-white">CSV File Upload</h3>
            </div>
            
            <div className="p-6">
              <form className="space-y-4">
                
                <div className="grid grid-cols-[150px_1fr] items-center">
                  <label className="text-sm text-gray-600">Lead Source</label>
                  <select 
                    value={csvSource}
                    onChange={(e) => setCsvSource(e.target.value)}
                    className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-[#1f375b] bg-transparent text-gray-600 appearance-none"
                  >
                    <option>Select Source</option>
                    <option>Premium lead</option>
                    <option>HNI lead</option>
                    <option>Web Lead</option>
                    <option>Fresh Lead</option>
                    <option>SEO</option>
                    <option>Pipeline</option>
                  </select>
                </div>

                <div className="grid grid-cols-[150px_1fr] items-center">
                  <label className="text-sm text-gray-600">Employee</label>
                  <select 
                    value={csvEmployee}
                    onChange={(e) => setCsvEmployee(e.target.value)}
                    className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-[#1f375b] bg-transparent text-gray-600 appearance-none"
                  >
                    <option>Select Employee</option>
                    <option>Admin User</option>
                    <option>Tanisha Muniya</option>
                    <option>Rahul Sharma</option>
                  </select>
                </div>

                <div className="grid grid-cols-[150px_1fr] items-center pb-4 border-b border-gray-200">
                  <label className="text-sm text-gray-600">CSV File</label>
                  <input 
                    type="file" 
                    accept=".csv,.xlsx,.xls"
                    ref={fileInputRef}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-1 file:px-3 file:border file:border-gray-300 file:bg-gray-50 file:text-sm file:hover:bg-gray-100" 
                  />
                </div>

                <p className="text-xs text-red-500 font-medium pt-2">* Note :- Column Count start with 0.</p>

                <div className="space-y-3 pt-2 w-3/4">
                  {[
                    { label: 'Mobile Column', key: 'mobile' },
                    { label: 'Name Column', key: 'name' },
                    { label: 'Email', key: 'email' },
                    { label: 'City Column', key: 'city' },
                    { label: 'Address Column', key: 'address' },
                    { label: 'Segment Column', key: 'segment' }
                  ].map((col) => (
                    <div key={col.key} className="grid grid-cols-[150px_1fr] items-center">
                      <label className="text-sm text-gray-600">{col.label}</label>
                      <input 
                        type="text" 
                        value={csvCols[col.key]}
                        onChange={(e) => setCsvCols({...csvCols, [col.key]: e.target.value})}
                        className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-[#1f375b] bg-transparent" 
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-center pt-6">
                  <button 
                    type="button" 
                    onClick={handleCSVUpload}
                    className="bg-[#1f375b] text-white px-8 py-2 text-sm font-medium hover:bg-[#112440] transition-colors shadow-sm"
                  >
                    Upload
                  </button>
                </div>

              </form>
            </div>
          </div>

          {/* Paste & Upload Box */}
          <div className="bg-white border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-[#1f375b] px-5 py-3">
              <h3 className="text-sm font-semibold text-white">Paste & Upload</h3>
            </div>
            
            <div className="p-6">
              <form className="space-y-6">
                
                <div className="grid grid-cols-[150px_1fr] items-center">
                  <label className="text-sm text-gray-600">Lead Source</label>
                  <select 
                    value={pasteSource}
                    onChange={(e) => setPasteSource(e.target.value)}
                    className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-[#1f375b] bg-transparent text-gray-600 appearance-none"
                  >
                    <option>Select Source</option>
                    <option>Premium lead</option>
                    <option>HNI lead</option>
                    <option>Web Lead</option>
                    <option>Fresh Lead</option>
                    <option>SEO</option>
                    <option>Pipeline</option>
                  </select>
                </div>

                <div className="grid grid-cols-[150px_1fr] items-center pb-4 border-b border-gray-200">
                  <label className="text-sm text-gray-600">Employee</label>
                  <select 
                    value={pasteEmployee}
                    onChange={(e) => setPasteEmployee(e.target.value)}
                    className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-[#1f375b] bg-transparent text-gray-600 appearance-none"
                  >
                    <option>Select Employee</option>
                    <option>Admin User</option>
                    <option>Tanisha Muniya</option>
                    <option>Rahul Sharma</option>
                  </select>
                </div>

                <div>
                  <textarea 
                    rows={4}
                    value={pasteData}
                    onChange={(e) => setPasteData(e.target.value)}
                    placeholder="Paste Mobile Numbers here..."
                    className="w-full border-b border-gray-300 py-2 text-sm outline-none focus:border-[#1f375b] bg-transparent resize-none placeholder-gray-400"
                  ></textarea>
                </div>

                <div className="flex justify-center pt-2">
                  <button 
                    type="button" 
                    onClick={handlePasteUpload}
                    className="bg-[#1f375b] text-white px-8 py-2 text-sm font-medium hover:bg-[#112440] transition-colors shadow-sm"
                  >
                    Upload
                  </button>
                </div>

              </form>
            </div>
          </div>

        </div>

        {/* Right Side: Leads Count Panel */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-gray-200 shadow-sm overflow-hidden sticky top-6">
            <div className="bg-[#1f375b] px-5 py-3">
              <h3 className="text-sm font-semibold text-white">Leads Count</h3>
            </div>
            
            <div className="p-6">
              <ul className="space-y-2 text-sm text-gray-700 font-medium">
                <li>• Premium Lead =&gt; 399</li>
                <li>• HNI Lead =&gt; 0</li>
                <li>• Web Lead =&gt; 0</li>
                <li>• Fresh Lead =&gt; 45656</li>
                <li>• SEO =&gt; 0</li>
                <li>• Pipe Line =&gt; 0</li>
              </ul>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default LeadUpload;
