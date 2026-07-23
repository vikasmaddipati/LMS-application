"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Configure Axios Defaults
axios.defaults.baseURL = 'http://localhost:3001/api/v1';

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  role: string;
  tenantId: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: any) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved auth state on mount
    const savedToken = localStorage.getItem('lms_token');
    const savedUser = localStorage.getItem('lms_user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: any) => {
    const response = await axios.post('/auth/login', credentials);
    const { accessToken, user: userData } = response.data.data;
    
    setToken(accessToken);
    setUser(userData);
    localStorage.setItem('lms_token', accessToken);
    localStorage.setItem('lms_user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    return userData;
  };

  const register = async (userDataPayload: any) => {
    const response = await axios.post('/auth/register', userDataPayload);
    const { accessToken, user: newUserData } = response.data.data;
    
    setToken(accessToken);
    setUser(newUserData);
    localStorage.setItem('lms_token', accessToken);
    localStorage.setItem('lms_user', JSON.stringify(newUserData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    return newUserData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    delete axios.defaults.headers.common['Authorization'];
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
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
