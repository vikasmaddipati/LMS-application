import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach JWT token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('lms_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    const tenantSlug = localStorage.getItem('lms_tenant_slug') || 'global-university';
    config.headers['x-tenant-slug'] = tenantSlug;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('lms_access_token');
      localStorage.removeItem('lms_refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
