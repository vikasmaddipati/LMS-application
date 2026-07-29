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
        setUser(userData);
        localStorage.setItem('lms_user', JSON.stringify(userData));
      }
    } catch {
      // Ignore reload failures
    }
  }, []);

  useEffect(() => {
    // Check for saved auth state on mount
    const savedToken = localStorage.getItem('lms_access_token') || localStorage.getItem('lms_token');
    const savedUser = localStorage.getItem('lms_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
      reload();
    }
    setIsLoading(false);
  }, [reload]);

  const login = async (credentials: any) => {
    const response = await api.post('/auth/login', credentials);
    const data = response.data?.data || response.data;
    const { accessToken, refreshToken } = data;
    
    const userRole = data.userRole || data.role || data.user?.userRole || data.user?.role || 'STUDENT';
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
      localStorage.setItem('lms_token', authToken);
      localStorage.setItem('lms_access_token', authToken);
    }
    if (refreshToken) {
      localStorage.setItem('lms_refresh_token', refreshToken);
    }
    if (userData) {
      localStorage.setItem('lms_user', JSON.stringify(userData));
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
      localStorage.setItem('lms_token', authToken);
      localStorage.setItem('lms_access_token', authToken);
    }
    if (refreshToken) {
      localStorage.setItem('lms_refresh_token', refreshToken);
    }
    if (newUserData) {
      localStorage.setItem('lms_user', JSON.stringify(newUserData));
    }
    return newUserData;
  };

  const updateUserAvatar = (avatarUrl: string | null) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updated = { ...prevUser, avatarUrl, avatar: avatarUrl };
      localStorage.setItem('lms_user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_access_token');
    localStorage.removeItem('lms_refresh_token');
    localStorage.removeItem('lms_user');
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

