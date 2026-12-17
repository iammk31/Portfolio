import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { portfolioApi } from '../api/portfolioApi';
import { getStoredTokens, setStoredTokens, clearStoredTokens } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const { accessToken } = getStoredTokens();
    if (!accessToken) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const me = await portfolioApi.getMe();
      setAdmin(me);
    } catch {
      clearStoredTokens();
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (identifier, password) => {
    const result = await portfolioApi.login({ identifier, password });
    setStoredTokens(result.accessToken, result.refreshToken);
    setAdmin(result.admin);
    return result.admin;
  };

  const logout = async () => {
    const { refreshToken } = getStoredTokens();
    await portfolioApi.logout(refreshToken);
    clearStoredTokens();
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, setAdmin, loading, isAuthenticated: Boolean(admin), login, logout, reload: loadSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
