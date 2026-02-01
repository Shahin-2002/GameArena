'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const AuthContext = createContext(null);

const extractDisplayName = (data) =>
  data?.user?.displayName ||
  data?.user?.name ||
  data?.user?.username ||
  data?.displayName ||
  data?.name ||
  data?.username ||
  null;

const extractBalance = (data) =>
  data?.walletBalance ??
  data?.user?.walletBalance ??
  data?.wallet?.balance ??
  null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const persistAuth = (nextUser, balance) => {
    if (typeof window === 'undefined') return;

    const stored = window.localStorage.getItem('authUser');
    let existing = {};
    try {
      existing = stored ? JSON.parse(stored) : {};
    } catch {
      existing = {};
    }

    const next = {
      ...existing,
      ...(nextUser ? { user: nextUser } : {}),
      ...(balance != null ? { walletBalance: balance } : {}),
    };

    window.localStorage.setItem('authUser', JSON.stringify(next));
  };

  const hydrateFromStorage = () => {
    if (typeof window === 'undefined') return;

    const storedUser = window.localStorage.getItem('authUser');
    if (!storedUser) return;

    try {
      const parsed = JSON.parse(storedUser);
      const storedUser =
        parsed?.user ||
        (parsed?.name || parsed?.username
          ? { name: parsed?.name, username: parsed?.username }
          : null);
      const balance = Number(parsed?.walletBalance ?? 0);

      if (storedUser) setUser(storedUser);
      if (Number.isFinite(balance)) setWalletBalance(balance);
    } catch {
      window.localStorage.removeItem('authUser');
    }
  };

  const setAuthFromData = (data, fallbackName) => {
    const rawUser = data?.user ?? data;
    const displayName = extractDisplayName(data) || fallbackName || null;
    const normalizedUser =
      rawUser && typeof rawUser === 'object'
        ? { ...rawUser, displayName, name: displayName }
        : displayName
          ? { name: displayName, displayName }
          : null;
    const balance = extractBalance(data);

    if (normalizedUser) {
      setUser(normalizedUser);
    }

    if (balance != null) {
      const numericBalance = Number(balance);
      if (Number.isFinite(numericBalance)) {
        setWalletBalance(numericBalance);
      }
    }

    if (normalizedUser || balance != null) {
      persistAuth(normalizedUser, balance);
    }
  };

  const clearAuth = () => {
    setUser(null);
    setWalletBalance(0);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('authUser');
    }
  };

  const refreshProfile = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.status === 401 || response.status === 403) {
        clearAuth();
        return false;
      }

      if (!response.ok) return false;

      const data = await response.json();
      setAuthFromData(data);
      return true;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return false;
    }
  };

  useEffect(() => {
    hydrateFromStorage();
    refreshProfile().finally(() => setIsLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      walletBalance,
      isLoading,
      isLoggedIn: Boolean(user?.displayName || user?.username || user?.name),
      setAuthFromData,
      refreshProfile,
      clearAuth,
    }),
    [user, walletBalance, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
