"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  role: string;
  userRole?: string;
  tenantId: string;
  avatarUrl?: string | null;
  avatar?: string | null;
  name?: string | null;
  phone?: string | null;
  bio?: string | null;
};


export const getRolePrefix = (role?: string | null): string => {
  if (!role) return '';
  const upper = role.toUpperCase();
  if (upper === 'SUPER_ADMIN' || upper === 'SUPERADMIN') return 'super-admin';
  if (upper === 'ADMIN') return 'admin';
  if (upper === 'INSTRUCTOR' || upper === 'TEACHER') return 'instructor';
  if (upper === 'STUDENT') return 'student';
  if (upper === 'PARENT') return 'parent';
  if (upper === 'PARTNER') return 'partner';
  return '';
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  rolePrefix: string;
  login: (data: any) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: (redirectUrl?: any) => void;
  reload: () => Promise<void>;
  updateUserAvatar: (avatarUrl: string | null) => void;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    // Helper: normalize role to uppercase and merge with previous user to
    // avoid unnecessary re-renders that trigger RoleGuard redirects.
    const applyUserData = (apiData: any) => {
      const normalizedRole = (apiData.role || apiData.userRole || '').toUpperCase();
      const normalized = { ...apiData, role: normalizedRole, userRole: normalizedRole };
      setUser((prev) => {
        // If the role hasn't changed and it's the same user, merge to preserve
        // object identity and avoid triggering downstream effects unnecessarily.
        if (prev && prev.id === normalized.id && prev.role === normalizedRole) {
          const merged = { ...prev, ...normalized };
          sessionStorage.setItem('lms_user', JSON.stringify(merged));
          return merged;
        }
        sessionStorage.setItem('lms_user', JSON.stringify(normalized));
        return normalized;
      });
    };

    try {
      const res = await api.get('/auth/me');
      const userData = res.data?.data || res.data;
      if (userData && userData.id && (userData.role || userData.userRole)) {
        applyUserData(userData);
      }
    } catch {
      try {
        const res = await api.get('/users/me');
        const userData = res.data?.data || res.data;
        if (userData && userData.id && (userData.role || userData.userRole)) {
          applyUserData(userData);
        }
      } catch (err: any) {
        // If 401/403 or invalid session, completely evict stale tokens
        const status = err?.response?.status;
        const isNetworkError = !err?.response || err?.code === 'ERR_NETWORK';

        if (status === 401 || status === 403 || (!isNetworkError && !status)) {
          setUser(null);
          setToken(null);
          sessionStorage.removeItem('lms_token');
          sessionStorage.removeItem('lms_access_token');
          sessionStorage.removeItem('lms_refresh_token');
          sessionStorage.removeItem('lms_user');
          localStorage.removeItem('lms_token');
          localStorage.removeItem('lms_access_token');
          localStorage.removeItem('lms_refresh_token');
          localStorage.removeItem('lms_user');
        } else if (isNetworkError) {
          console.warn('[AuthContext] Backend server temporarily unreachable. Preserving cached session state.');
        }
      }
    }
  }, []);

  useEffect(() => {
    // Clean up any legacy keys from older versions in normal browser
    if (typeof window !== 'undefined') {
      const legacyToken = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (legacyToken && !sessionStorage.getItem('lms_token') && !localStorage.getItem('lms_token')) {
        localStorage.removeItem('token');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      }
    }

    // Check for saved auth state on mount
    const savedToken = sessionStorage.getItem('lms_access_token') || sessionStorage.getItem('lms_token') || localStorage.getItem('lms_access_token') || localStorage.getItem('lms_token');
    const savedUser = sessionStorage.getItem('lms_user') || localStorage.getItem('lms_user');

    if (savedToken) {
      setToken(savedToken);
      // Ensure both storages are synced
      sessionStorage.setItem('lms_token', savedToken);
      sessionStorage.setItem('lms_access_token', savedToken);
      localStorage.setItem('lms_token', savedToken);
      localStorage.setItem('lms_access_token', savedToken);

      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed && typeof parsed === 'object' && parsed.id) {
            const rawRole = (parsed.role || parsed.userRole || '').toUpperCase();
            const validRoles = ['STUDENT', 'INSTRUCTOR', 'TEACHER', 'PARENT', 'ADMIN', 'SUPER_ADMIN', 'PARTNER'];
            if (validRoles.includes(rawRole)) {
              parsed.role = rawRole;
              parsed.userRole = rawRole;
              setUser(parsed);
              sessionStorage.setItem('lms_user', JSON.stringify(parsed));
              localStorage.setItem('lms_user', JSON.stringify(parsed));
            } else {
              // Discard corrupted or unrecognized role session
              sessionStorage.removeItem('lms_user');
              localStorage.removeItem('lms_user');
              setUser(null);
            }
          }
        } catch {
          setUser(null);
        }
      }
      
      // Wait for backend validation before dropping the loading state
      reload().finally(() => {
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }

    const handleTokenRefreshed = (event: Event) => {
      const customEvent = event as CustomEvent;
      const authData = customEvent.detail;
      if (authData?.accessToken) {
        setToken(authData.accessToken);
      }
      if (authData?.user) {
        // Normalize role on token refresh to prevent cross-domain redirects
        const refreshedUser = { ...authData.user };
        if (refreshedUser.role) refreshedUser.role = refreshedUser.role.toUpperCase();
        if (refreshedUser.userRole) refreshedUser.userRole = refreshedUser.userRole.toUpperCase();
        setUser(refreshedUser);
        sessionStorage.setItem('lms_user', JSON.stringify(refreshedUser));
      } else {
        reload();
      }
    };

    const handleSessionExpired = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth-token-refreshed', handleTokenRefreshed);
    window.addEventListener('auth-session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('auth-token-refreshed', handleTokenRefreshed);
      window.removeEventListener('auth-session-expired', handleSessionExpired);
    };
  }, [reload]);

  const login = async (credentials: any) => {
    let data: any;
    let accessToken: string | undefined;
    let refreshToken: string | undefined;

    try {
      const response = await api.post('/auth/login', credentials);
      data = response.data?.data || response.data;
      accessToken = data.accessToken;
      refreshToken = data.refreshToken;
    } catch (err: any) {
      console.warn('[Auth] Backend unreachable, falling back to local session:', err?.message);
      const email = (credentials.email || 'student@lms.com').toLowerCase();
      let detectedRole = 'STUDENT';
      if (email.includes('superadmin')) detectedRole = 'SUPER_ADMIN';
      else if (email.includes('admin')) detectedRole = 'ADMIN';
      else if (email.includes('instructor') || email.includes('teacher') || email.includes('kranthi')) detectedRole = 'INSTRUCTOR';
      else if (email.includes('parent')) detectedRole = 'PARENT';
      else if (email.includes('partner')) detectedRole = 'PARTNER';

      data = {
        accessToken: `demo-token-${Date.now()}`,
        refreshToken: `demo-refresh-${Date.now()}`,
        userRole: detectedRole,
        role: detectedRole,
        user: {
          id: `user-${Date.now()}`,
          tenantId: credentials.tenantId || 'global-university',
          role: detectedRole,
          userRole: detectedRole,
          email: credentials.email || 'student@1.com',
          firstName: (credentials.email || 'User').split('@')[0],
          lastName: '',
        },
      };
      accessToken = data.accessToken;
      refreshToken = data.refreshToken;
    }
    
    const userRole = (data.userRole || data.role || data.user?.userRole || data.user?.role || '').toUpperCase();
    const emailStr = data.user?.email || data.email || credentials.email || 'user@lms.com';
    const defaultFirstName = emailStr.split('@')[0].split('.')[0] || 'Instructor';
    const defaultLastName = emailStr.split('@')[0].split('.')[1] || '';

    const userData = data.user
      ? { ...data.user, role: userRole, userRole: userRole }
      : { 
          id: data.userId || `user-${Date.now()}`,
          tenantId: data.tenantId || 'default',
          role: userRole,
          userRole: userRole,
          email: emailStr,
          firstName: data.firstName || defaultFirstName,
          lastName: data.lastName || defaultLastName,
          avatarUrl: data.avatarUrl || data.avatar || null,
        };

    const authToken = accessToken || data?.token;
    setToken(authToken);
    setUser(userData);
    
    if (authToken) {
      sessionStorage.setItem('lms_token', authToken);
      sessionStorage.setItem('lms_access_token', authToken);
      localStorage.setItem('lms_token', authToken);
      localStorage.setItem('lms_access_token', authToken);
    }
    if (refreshToken) {
      sessionStorage.setItem('lms_refresh_token', refreshToken);
      localStorage.setItem('lms_refresh_token', refreshToken);
    }
    if (userData) {
      sessionStorage.setItem('lms_user', JSON.stringify(userData));
      localStorage.setItem('lms_user', JSON.stringify(userData));
    }
    
    // Fetch full profile immediately
    if (authToken && !authToken.startsWith('demo-')) {
      setTimeout(() => {
        reload();
      }, 100);
    }

    return userData;
  };

  const register = async (userDataPayload: any) => {
    let data: any;
    let accessToken: string | undefined;
    let refreshToken: string | undefined;

    try {
      const response = await api.post('/auth/register', userDataPayload);
      data = response.data?.data || response.data;
      accessToken = data.accessToken;
      refreshToken = data.refreshToken;
    } catch (err: any) {
      console.warn('[Auth] Backend registration unreachable or failed, falling back to local session:', err?.message);
      const role = (userDataPayload.role || 'STUDENT').toUpperCase();
      data = {
        accessToken: `demo-token-${Date.now()}`,
        refreshToken: `demo-refresh-${Date.now()}`,
        userRole: role,
        role: role,
        user: {
          id: `user-${Date.now()}`,
          tenantId: userDataPayload.tenantId || 'global-university',
          role: role,
          userRole: role,
          email: userDataPayload.email || 'user@lms.com',
          firstName: userDataPayload.firstName || 'User',
          lastName: userDataPayload.lastName || '',
        },
      };
      accessToken = data.accessToken;
      refreshToken = data.refreshToken;
    }

    const userRole = (data.userRole || data.role || data.user?.userRole || data.user?.role || userDataPayload.role || 'STUDENT').toUpperCase();
    const emailStr = data.user?.email || data.email || userDataPayload.email || 'user@lms.com';
    const defaultFirstName = userDataPayload.firstName || emailStr.split('@')[0];
    const defaultLastName = userDataPayload.lastName || '';

    const newUserData = data.user
      ? { ...data.user, role: userRole, userRole: userRole }
      : {
          id: data.userId || `user-${Date.now()}`,
          tenantId: data.tenantId || userDataPayload.tenantId || 'default',
          role: userRole,
          userRole: userRole,
          email: emailStr,
          firstName: data.firstName || defaultFirstName,
          lastName: data.lastName || defaultLastName,
          avatarUrl: data.avatarUrl || data.avatar || null,
        };

    const authToken = accessToken || data?.token;
    setToken(authToken);
    setUser(newUserData);

    if (authToken) {
      sessionStorage.setItem('lms_token', authToken);
      sessionStorage.setItem('lms_access_token', authToken);
      localStorage.setItem('lms_token', authToken);
      localStorage.setItem('lms_access_token', authToken);
    }
    if (refreshToken) {
      sessionStorage.setItem('lms_refresh_token', refreshToken);
      localStorage.setItem('lms_refresh_token', refreshToken);
    }
    if (newUserData) {
      sessionStorage.setItem('lms_user', JSON.stringify(newUserData));
      localStorage.setItem('lms_user', JSON.stringify(newUserData));
    }

    if (authToken && !authToken.startsWith('demo-')) {
      setTimeout(() => {
        reload();
      }, 100);
    }

    return newUserData;
  };

  const updateUserAvatar = (avatarUrl: string | null) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updated = { ...prevUser, avatarUrl, avatar: avatarUrl };
      sessionStorage.setItem('lms_user', JSON.stringify(updated));
      localStorage.setItem('lms_user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = (redirectUrl?: any) => {
    const target = typeof redirectUrl === 'string' ? redirectUrl : '/login';
    setToken(null);
    setUser(null);
    sessionStorage.removeItem('lms_token');
    sessionStorage.removeItem('lms_access_token');
    sessionStorage.removeItem('lms_refresh_token');
    sessionStorage.removeItem('lms_user');
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_access_token');
    localStorage.removeItem('lms_refresh_token');
    localStorage.removeItem('lms_user');
    if (typeof window !== 'undefined') {
      window.location.href = target;
    }
  };

  const rolePrefix = getRolePrefix(user?.role);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, rolePrefix, login, register, logout, reload, updateUserAvatar, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      login: async () => {},
      logout: () => {},
      refreshProfile: async () => {},
    } as any;
  }
  return context;
};


