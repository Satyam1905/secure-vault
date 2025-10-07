'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';
import { deriveKey } from '@/lib/crypto';

interface SessionContextType {
  token: string | null;
  encryptionKey: string | null;
  login: (token: string, masterPassword: string, salt: string) => void;
  logout: () => void;
}

const SessionContext = createContext<SessionContextType | null>(null);

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [encryptionKey, setEncryptionKey] = useState<string | null>(null);

  const login = (newToken: string, masterPassword: string, salt: string) => {
    const key = deriveKey(masterPassword, salt);
    setToken(newToken);
    setEncryptionKey(key);
    localStorage.setItem('authToken', newToken);
  };

  const logout = () => {
    setToken(null);
    setEncryptionKey(null);
    localStorage.removeItem('authToken');
  };
  
  const value = { token, encryptionKey, login, logout };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};