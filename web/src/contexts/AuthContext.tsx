import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types';
import * as authService from '../services/authService';
import { storeTokens, clearTokens, ACCESS_TOKEN_KEY } from '../services/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: authService.RegisterPayload) => Promise<void>;
  loginWithTokens: (user: User, accessToken: string, refreshToken: string) => void;
  updateUser: (patch: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .fetchMe()
      .then(setUser)
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const { user: loggedInUser, accessToken, refreshToken } = await authService.login({ email, password });
    storeTokens(accessToken, refreshToken);
    setUser(loggedInUser);
  }

  async function register(payload: authService.RegisterPayload) {
    const { user: registeredUser, accessToken, refreshToken } = await authService.register(payload);
    storeTokens(accessToken, refreshToken);
    setUser(registeredUser);
  }

  function loginWithTokens(loggedInUser: User, accessToken: string, refreshToken: string) {
    storeTokens(accessToken, refreshToken);
    setUser(loggedInUser);
  }

  function updateUser(patch: Partial<User>) {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  function logout() {
    authService.logout().catch(() => undefined);
    clearTokens();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithTokens, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
