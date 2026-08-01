import React, { useState } from 'react';
import { User, Lock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

const Login = () => {
  const [showToast, setShowToast] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await api.post('/api/auth/login', {
        email: username,
        password: password
      });
      
      const { token, user } = response.data.data || response.data;
      
      if (!token) {
        throw new Error('Authentication failed');
      }

      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify({
        ...user,
        username: user.email,
        role: user.role?.toLowerCase()
      }));
      
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        navigate('/');
      }, 1500);
    } catch (err) {
      const errorMsg = err?.response?.data?.errors 
        ? err.response.data.errors.map(e => e.field + ': ' + e.message).join(', ')
        : err?.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 h-screen flex items-center justify-center relative">
      {showToast && (
        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-emerald-500 text-white px-6 py-2 rounded shadow-xl flex items-center gap-2 z-50 animate-bounce">
          <CheckCircle2 size={18} />
          <span className="font-medium">Logged in successfully!</span>
        </div>
      )}

      <div className="bg-[#1f375b]/[0.03] backdrop-blur-md border-2 border-blue-400/60 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden">
        <div className="px-8 py-6 border-b border-[#1f375b]/20 bg-white/50 flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-[#1f375b]/10 rounded-full flex items-center justify-center text-[#1f375b] mb-4 shadow-inner">
            <User size={32} />
          </div>
          <h2 className="text-2xl font-bold text-[#1f375b] tracking-wide">Welcome Back</h2>
          <p className="text-[#1f375b]/60 text-sm mt-1">Please login to your account</p>
        </div>

        <div className="p-8 bg-white/40">
          {error && <div className="mb-4 text-red-500 text-sm font-semibold text-center">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">Email / Username</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all placeholder-[#1f375b]/40"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#1f375b] mb-1.5">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border-2 border-[#1f375b]/20 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#1f375b] outline-none focus:border-[#1f375b] focus:ring-2 focus:ring-[#1f375b]/20 transition-all placeholder-[#1f375b]/40"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-[#1f375b] text-white py-3 rounded-lg font-bold text-sm hover:bg-[#112440] hover:scale-[1.02] transition-all shadow-md hover:shadow-lg mt-4 disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
