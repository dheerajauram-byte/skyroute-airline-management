import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('skyroute_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('skyroute_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('skyroute_token')));

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('skyroute_token');
    if (!activeToken) {
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.me();
      setUser(res.data.data);
      localStorage.setItem('skyroute_user', JSON.stringify(res.data.data));
    } catch {
      localStorage.removeItem('skyroute_token');
      localStorage.removeItem('skyroute_user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token: newToken, user: userData } = res.data.data;
    localStorage.setItem('skyroute_token', newToken);
    localStorage.setItem('skyroute_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    const { token: newToken, user: userData } = res.data.data;
    localStorage.setItem('skyroute_token', newToken);
    localStorage.setItem('skyroute_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    try {
      if (token) await authApi.logout();
    } catch {
      // ignore network errors on logout
    } finally {
      localStorage.removeItem('skyroute_token');
      localStorage.removeItem('skyroute_user');
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
