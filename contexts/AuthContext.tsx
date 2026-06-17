import axios from 'axios';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import * as authApi from '@/lib/api/auth';
import type { User } from '@/lib/api/types';
import { getOrCreateDeviceId } from '@/lib/device-id';
import { clearToken, getStoredToken } from '@/lib/storage';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<void>;
  convertGuest: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    const me = await authApi.getMe();
    setUser(me);
  }, []);

  const initializeAuth = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getStoredToken();
      if (token) {
        try {
          await refreshUser();
          return;
        } catch {
          await clearToken();
        }
      }

      const deviceId = await getOrCreateDeviceId();
      const payload = await authApi.guestAuth({ device_id: deviceId });
      setUser(payload.user);
    } catch (err) {
      setError(getErrorMessage(err));
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [refreshUser]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const payload = await authApi.login({ email, password });
      setUser(payload.user);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    }
  }, []);

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      passwordConfirmation: string
    ) => {
      setError(null);
      try {
        const payload = await authApi.register({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
        });
        setUser(payload.user);
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      }
    },
    []
  );

  const convertGuest = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      passwordConfirmation: string
    ) => {
      setError(null);
      try {
        const payload = await authApi.convertGuest({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
        });
        setUser(payload.user);
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setError(null);
    try {
      await authApi.logout();
    } catch {
      await clearToken();
    }

    setUser(null);
    await initializeAuth();
  }, [initializeAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      error,
      initializeAuth,
      login,
      register,
      convertGuest,
      logout,
      refreshUser,
    }),
    [
      user,
      isLoading,
      error,
      initializeAuth,
      login,
      register,
      convertGuest,
      logout,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
