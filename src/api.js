import axios from 'axios';

const api = axios.create({
  baseURL: 'https://crm-backend-znkr.onrender.com',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      import('react-hot-toast').then(({ toast }) => {
        toast.error('Session expired. Please login again.');
      });
      // Clear localStorage and redirect to login on 401
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      // Add slight delay to allow toast to render before redirect
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    }
    return Promise.reject(error);
  }
);

export default api;
