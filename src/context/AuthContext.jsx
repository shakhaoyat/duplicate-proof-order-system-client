'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '@/services/api';
import { clearCheckoutSession } from '@/utils/checkoutStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchCurrentUser();
      setUser(data?.user || null);
      return data?.user || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const data = await registerUser({ name, email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Proceed with local cleanup even if cookie was already expired
    } finally {
      setUser(null);
      clearCheckoutSession();
      toast.success('Signed out successfully.');
      router.push('/login');
    }
  }, [router]);

  const handleSessionExpired = useCallback(
    (redirectPath = '/') => {
      setUser(null);
      toast.error('Your session has expired. Please sign in again.');
      const encoded = encodeURIComponent(redirectPath);
      router.push(`/login?redirect=${encoded}`);
    },
    [router]
  );

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      handleSessionExpired,
    }),
    [user, isLoading, login, register, logout, refreshUser, handleSessionExpired]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
