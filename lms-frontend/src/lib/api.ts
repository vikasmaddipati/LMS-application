import axios from 'axios';

export const getApiBase = (): string => {
  if (typeof window === 'undefined') {
    return process.env.INTERNAL_API_URL || process.env.API_URL || (process.env.NODE_ENV === 'production' ? 'https://api.lms.zerosyntax.in' : 'http://localhost:5000');
  }
  if (window.location.hostname.endsWith('zerosyntax.in')) {
    return 'https://api.lms.zerosyntax.in';
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
};

export const getSocketUrl = (): string => {
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('zerosyntax.in')) {
    return 'https://api.lms.zerosyntax.in';
  }
  return process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
};

export const API_BASE = getApiBase();

export const isProtectedPath = (pathname?: string): boolean => {
  if (!pathname) return false;
  // Explicit public pages where authentication failure must NEVER redirect
  if (
    pathname === '/' ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/terms') ||
    pathname.startsWith('/privacy') ||
    pathname.startsWith('/verify-certificate') ||
    pathname === '/super-admin/login'
  ) {
    return false;
  }
  const protectedPrefixes = [
    '/student',
    '/instructor',
    '/admin',
    '/super-admin',
    '/parent',
    '/partner',
    '/tenant-management',
    '/live',
    '/live-class',
    '/live-classes',
    '/onboarding',
    '/profile-completion',
  ];
  return protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
};

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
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

// Attach JWT token & tenant slug from sessionStorage or localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname.endsWith('zerosyntax.in') && (!config.baseURL || config.baseURL.includes('localhost'))) {
      config.baseURL = 'https://api.lms.zerosyntax.in';
    }
    const token = sessionStorage.getItem('lms_access_token') || sessionStorage.getItem('lms_token') || localStorage.getItem('lms_access_token') || localStorage.getItem('lms_token');
    if (token) {
      if (!sessionStorage.getItem('lms_access_token')) {
        sessionStorage.setItem('lms_access_token', token);
        sessionStorage.setItem('lms_token', token);
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    const tenantSlug = sessionStorage.getItem('lms_tenant_slug') || localStorage.getItem('lms_tenant_slug') || 'global-university';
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

    // Handle Network Errors
    if (!err.response || err.code === 'ERR_NETWORK') {
      const activeBase = (typeof window !== 'undefined' && window.location.hostname.endsWith('zerosyntax.in'))
        ? 'https://api.lms.zerosyntax.in'
        : (API_BASE || 'http://localhost:5000');
      console.warn(`[Axios Network Notice] Backend at ${activeBase} is restarting or offline. Method: ${originalRequest?.method?.toUpperCase()} ${originalRequest?.url}`);
      return Promise.reject(new Error("Unable to connect to backend server. Please verify the backend service is running."));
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

      const refreshToken = sessionStorage.getItem('lms_refresh_token') || localStorage.getItem('lms_refresh_token');

      if (!refreshToken) {
        isRefreshing = false;
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('lms_token');
          sessionStorage.removeItem('lms_access_token');
          sessionStorage.removeItem('lms_refresh_token');
          sessionStorage.removeItem('lms_user');
          localStorage.removeItem('lms_token');
          localStorage.removeItem('lms_access_token');
          localStorage.removeItem('lms_refresh_token');
          localStorage.removeItem('lms_user');
          window.dispatchEvent(new CustomEvent('auth-session-expired'));
          if (isProtectedPath(window.location.pathname)) {
            window.location.href = '/login';
          }
        }
        return Promise.reject(err);
      }

      try {
        const response = await axios.post(`${API_BASE}/auth/refresh`, {
          refreshToken,
        });

        const authData = response.data?.data || response.data;
        const newAccessToken = authData?.accessToken;
        const newRefreshToken = authData?.refreshToken;
        const refreshedUser = authData?.user;

        if (newAccessToken) {
          sessionStorage.setItem('lms_token', newAccessToken);
          sessionStorage.setItem('lms_access_token', newAccessToken);
          localStorage.setItem('lms_token', newAccessToken);
          localStorage.setItem('lms_access_token', newAccessToken);
          if (newRefreshToken) {
            sessionStorage.setItem('lms_refresh_token', newRefreshToken);
            localStorage.setItem('lms_refresh_token', newRefreshToken);
          }
          if (refreshedUser) {
            sessionStorage.setItem('lms_user', JSON.stringify(refreshedUser));
            localStorage.setItem('lms_user', JSON.stringify(refreshedUser));
          }
          api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          
          window.dispatchEvent(new CustomEvent('auth-token-refreshed', { detail: authData }));
          
          processQueue(null, newAccessToken);
          return api(originalRequest);
        } else {
          throw new Error('Refresh token invalid');
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('lms_token');
          sessionStorage.removeItem('lms_access_token');
          sessionStorage.removeItem('lms_refresh_token');
          sessionStorage.removeItem('lms_user');
          localStorage.removeItem('lms_token');
          localStorage.removeItem('lms_access_token');
          localStorage.removeItem('lms_refresh_token');
          localStorage.removeItem('lms_user');
          window.dispatchEvent(new CustomEvent('auth-session-expired'));
          if (isProtectedPath(window.location.pathname)) {
            window.location.href = '/login';
          }
        }
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(err);
  }
);

export default api;

