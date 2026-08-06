"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { getWorkspaceAuth, setWorkspaceAuth, clearWorkspaceAuth } from '@/lib/auth-storage';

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
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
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
    try {
      const res = await api.get('/users/me');
      const userData = res.data?.data || res.data;
      if (userData) {
        const rawRole = userData.role || userData.userRole || 'STUDENT';
        const normalizedRole = String(rawRole).toUpperCase();
        const normalizedUser = {
          ...userData,
          role: normalizedRole,
          userRole: normalizedRole,
        };
        setUser(normalizedUser);
        const { token: activeToken, refreshToken: activeRefresh } = getWorkspaceAuth(typeof window !== 'undefined' ? window.location.pathname : undefined);
        if (activeToken) {
          setWorkspaceAuth(normalizedUser, activeToken, activeRefresh || undefined);
        }
      }
    } catch {
      // Ignore reload failures
    }
  }, []);

  useEffect(() => {
    // Check for workspace-isolated auth state on mount
    const { token: savedToken, user: savedUser } = getWorkspaceAuth(typeof window !== 'undefined' ? window.location.pathname : undefined);

    if (savedToken && savedUser) {
      setToken(savedToken);
      const rawRole = savedUser.role || savedUser.userRole || 'STUDENT';
      const normalizedRole = String(rawRole).toUpperCase();
      setUser({ ...savedUser, role: normalizedRole, userRole: normalizedRole });
      reload();
    } else {
      setUser(null);
      setToken(null);
    }
    setIsLoading(false);
  }, [reload]);

  const login = async (credentials: any) => {
    const response = await api.post('/auth/login', credentials);
    const data = response.data?.data || response.data;
    const { accessToken, refreshToken } = data;
    
    const rawRole = data.userRole || data.role || data.user?.userRole || data.user?.role || 'STUDENT';
    const userRole = String(rawRole).toUpperCase();
    const isInstructorRole = userRole === 'INSTRUCTOR' || userRole === 'TEACHER' || userRole === 'ADMIN';

    const emailStr = data.user?.email || data.email || credentials.email || 'user@lms.com';
    const emailPrefix = emailStr.split('@')[0];
    const defaultFirstName = data.firstName || data.user?.firstName || (emailPrefix ? (emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1)) : (isInstructorRole ? 'Instructor' : 'Student'));
    const defaultLastName = data.lastName || data.user?.lastName || '';

    const userData = data.user
      ? { ...data.user, role: userRole, userRole: userRole, firstName: data.user.firstName || defaultFirstName }
      : { 
          id: data.userId || `user-${Date.now()}`,
          tenantId: data.tenantId || 'default',
          role: userRole,
          userRole: userRole,
          email: emailStr,
          firstName: defaultFirstName,
          lastName: defaultLastName,
          avatarUrl: data.avatarUrl || data.avatar || null,
        };

    const authToken = accessToken || response.data?.token;
    setToken(authToken);
    setUser(userData);
    
    if (authToken) {
      setWorkspaceAuth(userData, authToken, refreshToken);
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
      setWorkspaceAuth(newUserData, authToken, refreshToken);
    }
    return newUserData;
  };

  const updateUserAvatar = (avatarUrl: string | null) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updated = { ...prevUser, avatarUrl, avatar: avatarUrl };
      const { token: activeToken, refreshToken: activeRefresh } = getWorkspaceAuth(typeof window !== 'undefined' ? window.location.pathname : undefined);
      if (activeToken) {
        setWorkspaceAuth(updated, activeToken, activeRefresh || undefined);
      }
      return updated;
    });
  };

  const logout = () => {
    clearWorkspaceAuth(typeof window !== 'undefined' ? window.location.pathname : undefined);
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, reload, updateUserAvatar, setUser }}>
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

