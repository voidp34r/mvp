'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getSessionToken, setSessionToken, clearSessionToken } from '@/lib/api';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface AuthContextType {
  user: AuthUser | null;
  sessionToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessionToken, setSessionTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getSessionToken();
    if (token) {
      setSessionTokenState(token);
      // In production, validate session with /auth/me
    }
    setIsLoading(false);
  }, []);

  const login = (token: string, userData: AuthUser) => {
    setSessionToken(token);
    setSessionTokenState(token);
    setUser(userData);
  };

  const logout = () => {
    clearSessionToken();
    setSessionTokenState(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    sessionToken,
    isAuthenticated: !!sessionToken,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
