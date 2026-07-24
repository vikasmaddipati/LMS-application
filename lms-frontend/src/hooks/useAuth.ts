'use client';
import { useState, useEffect, useCallback } from 'react';
import { authApi, LoginPayload, RegisterPayload } from '@/lib/auth-api';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName?: string;
  tenantId: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('lms_access_token');
    if (!token) { setLoading(false); return; }
    try {
      const res = await authApi.getMe();
      const userData = (res.data as any)?.data || res.data;
      setUser(userData);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (data: LoginPayload) => {
    const res = await authApi.login(data);
    const authData = (res.data as any)?.data || res.data;
    if (authData?.accessToken) {
      localStorage.setItem('lms_access_token', authData.accessToken);
    }
    if (authData?.refreshToken) {
      localStorage.setItem('lms_refresh_token', authData.refreshToken);
    }
    await loadUser();
    return authData;
  };

  const register = async (data: RegisterPayload) => {
    const res = await authApi.register(data);
    const authData = (res.data as any)?.data || res.data;
    if (authData?.accessToken) {
      localStorage.setItem('lms_access_token', authData.accessToken);
    }
    if (authData?.refreshToken) {
      localStorage.setItem('lms_refresh_token', authData.refreshToken);
    }
    await loadUser();
    return authData;
  };

  const logout = async () => {
    try { await authApi.logout(); } catch {}
    localStorage.removeItem('lms_access_token');
    localStorage.removeItem('lms_refresh_token');
    setUser(null);
    window.location.href = '/login';
  };

  const firebaseLogin = async (data: { firebaseToken: string; provider: string; email?: string; phone?: string; uid: string }) => {
    const res = await authApi.firebaseLogin(data);
    const authData = (res.data as any)?.data || res.data;
    if (authData?.accessToken) {
      localStorage.setItem('lms_access_token', authData.accessToken);
    }
    if (authData?.refreshToken) {
      localStorage.setItem('lms_refresh_token', authData.refreshToken);
    }
    await loadUser();
    return authData;
  };

  return { user, loading, login, register, firebaseLogin, logout, reload: loadUser };
}

