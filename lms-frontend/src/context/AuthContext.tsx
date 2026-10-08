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
  if (upper === 'INSTRUCTOR' || upper === 'TEACHER') return 'instructor';
  if (upper === 'ADMIN' || upper === 'SUPER_ADMIN') return 'admin';
  if (upper === 'STUDENT') return 'student';
  return '';
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  rolePrefix: string;
  login: (data: any) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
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
      } catch {
        // Leave existing user intact or ignore
      }
    }
  }, []);

  useEffect(() => {
    // Check for saved auth state on mount
    const savedToken = sessionStorage.getItem('lms_access_token') || sessionStorage.getItem('lms_token');
    const savedUser = sessionStorage.getItem('lms_user');

    if (savedToken) {
      setToken(savedToken);
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed && typeof parsed === 'object' && parsed.id) {
            // Normalize role to uppercase to prevent case-mismatch redirects
            if (parsed.role) parsed.role = parsed.role.toUpperCase();
            if (parsed.userRole) parsed.userRole = parsed.userRole.toUpperCase();
            setUser(parsed);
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

    window.addEventListener('auth-token-refreshed', handleTokenRefreshed);
    return () => {
      window.removeEventListener('auth-token-refreshed', handleTokenRefreshed);
    };
  }, [reload]);

  const login = async (credentials: any) => {
    const response = await api.post('/auth/login', credentials);
    const data = response.data?.data || response.data;
    const { accessToken, refreshToken } = data;
    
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

    const authToken = accessToken || response.data?.token;
    setToken(authToken);
    setUser(userData);
    
    if (authToken) {
      sessionStorage.setItem('lms_token', authToken);
      sessionStorage.setItem('lms_access_token', authToken);
    }
    if (refreshToken) {
      sessionStorage.setItem('lms_refresh_token', refreshToken);
    }
    if (userData) {
      sessionStorage.setItem('lms_user', JSON.stringify(userData));
    }
    
    // Fetch full profile immediately
    setTimeout(() => {
      reload();
    }, 100);

    return userData;
  };

  const register = async (userDataPayload: any) => {
    const response = await api.post('/auth/register', userDataPayload);
    const { accessToken, refreshToken, user: newUserData } = response.data?.data || response.data;
    
    const authToken = accessToken || response.data?.token;
    setToken(authToken);
    setUser(newUserData);
    
    if (authToken) {
      sessionStorage.setItem('lms_token', authToken);
      sessionStorage.setItem('lms_access_token', authToken);
    }
    if (refreshToken) {
      sessionStorage.setItem('lms_refresh_token', refreshToken);
    }
    if (newUserData) {
      sessionStorage.setItem('lms_user', JSON.stringify(newUserData));
    }
    return newUserData;
  };

  const updateUserAvatar = (avatarUrl: string | null) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updated = { ...prevUser, avatarUrl, avatar: avatarUrl };
      sessionStorage.setItem('lms_user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem('lms_token');
    sessionStorage.removeItem('lms_access_token');
    sessionStorage.removeItem('lms_refresh_token');
    sessionStorage.removeItem('lms_user');
    window.location.href = '/login';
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
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


