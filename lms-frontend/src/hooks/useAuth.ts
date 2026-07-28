'use client';
import { useAuth as useContextAuth } from '@/context/AuthContext';
export type { User as AuthUser } from '@/context/AuthContext';

export function useAuth() {
  const context = useContextAuth();
  return {
    ...context,
    loading: context.isLoading,
  };
}


