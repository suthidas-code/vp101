import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { isAuthenticated, setAuthenticated, logout as doLogout } from '../lib/auth';

interface AuthContextType {
  authed: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  authed: false,
  login: () => {},
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(() => isAuthenticated());

  const login = () => {
    setAuthenticated(true);
    setAuthed(true);
  };

  const logout = () => {
    doLogout();
    setAuthed(false);
  };

  // Sync across tabs (if user logs out in another tab)
  useEffect(() => {
    const handleStorage = () => {
      setAuthed(isAuthenticated());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <AuthContext.Provider value={{ authed, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
