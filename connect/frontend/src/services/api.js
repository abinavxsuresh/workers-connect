import axios from 'axios';

// Base URL for API - use proxy in development (see package.json proxy)
const API_BASE = process.env.REACT_APP_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token to every request if stored
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getMe: () => api.get('/api/auth/me')
};

// Workers APIs
export const workersAPI = {
  getAll: (params) => api.get('/api/workers', { params }),
  getById: (id) => api.get(`/api/workers/${id}`),
  createProfile: (data) => api.post('/api/workers/profile', data),
  updateProfile: (data) => api.put('/api/workers/profile', data),
  getMyProfile: () => api.get('/api/workers/profile')
};

// Bookings APIs
export const bookingsAPI = {
  create: (data) => api.post('/api/bookings', data),
  getMy: () => api.get('/api/bookings/my'),
  updateStatus: (id, status) => api.put(`/api/bookings/${id}/status`, { status })
};

export default api;
