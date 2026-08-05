import axios from 'axios';
import { getWorkspaceAuth, setWorkspaceAuth, clearWorkspaceAuth, getWorkspaceRole } from './auth-storage';

// Target NestJS backend directly on port 5000
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Queue for failed requests while refreshing token
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Attach JWT token & tenant slug from workspace-isolated storage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const { token, user } = getWorkspaceAuth(window.location.pathname);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const tenantSlug = localStorage.getItem('lms_tenant_slug') || user?.tenantId || 'global-university';
    config.headers['x-tenant-slug'] = tenantSlug;
  }

  // Remove default Content-Type header if body is FormData so browser sets multipart/form-data with boundary
  if (config.data instanceof FormData) {
    if (typeof config.headers.unset === 'function') {
      config.headers.unset('Content-Type');
    } else {
      delete config.headers['Content-Type'];
      delete config.headers['content-type'];
    }
  }

  return config;
});

// Response interceptor with Silent Token Refresh & Network Error Fallback
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    // Handle Network Errors (Offline backend on port 5000)
    if (!err.response || err.code === 'ERR_NETWORK') {
      console.warn(`[Axios Network Notice] Backend at ${API_BASE} is restarting or offline. Method: ${originalRequest?.method?.toUpperCase()} ${originalRequest?.url}`);
      
      // For GET requests, return an empty structured fallback object to prevent UI crashes
      if (originalRequest?.method === 'get') {
        return Promise.resolve({
          data: [],
          status: 200,
          statusText: 'OK (Fallback)',
          headers: {},
          config: originalRequest,
        });
      }
      return Promise.reject(new Error("Unable to connect to backend server. Please verify NestJS is running on port 5000."));
    }

    // Do not attempt refresh on auth endpoints to prevent infinite loops
    if (
      err.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh') &&
      typeof window !== 'undefined'
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const { refreshToken, user } = getWorkspaceAuth(typeof window !== 'undefined' ? window.location.pathname : undefined);

      if (!refreshToken) {
        isRefreshing = false;
        return Promise.reject(err);
      }

      try {
        const response = await axios.post(`${API_BASE}/auth/refresh`, {
          refreshToken,
        });

        const authData = response.data?.data || response.data;
        const newAccessToken = authData?.accessToken;
        const newRefreshToken = authData?.refreshToken || refreshToken;

        if (newAccessToken) {
          setWorkspaceAuth(user || authData?.user || { role: getWorkspaceRole() }, newAccessToken, newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          processQueue(null, newAccessToken);
          return api(originalRequest);
        } else {
          throw new Error('Refresh token invalid');
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        clearWorkspaceAuth();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(err);
  }
);

export default api;
