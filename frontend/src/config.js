// API base URL
export const API_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;

// Default request headers
export const getDefaultHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '',
});

// Set up axios defaults
import axios from 'axios';

axios.defaults.baseURL = API_BASE_URL;
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 Unauthorized
export const setupResponseInterceptor = (onUnauthorized) => {
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        if (onUnauthorized) {
          onUnauthorized();
        }
      }
      return Promise.reject(error);
    }
  );
};
