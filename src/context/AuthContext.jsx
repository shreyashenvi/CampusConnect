import { createContext, useContext, useEffect, useState } from 'react';
import {
  registerUser, loginUser, logoutUser, subscribeToAuth,
} from '../services/authService';
import { isFirebaseConfigured } from '../firebase/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Demo data is seeded at module load time in main.jsx (before first
    // render), so by the time this effect runs localStorage is already
    // populated.
    const unsubscribe = subscribeToAuth((profile) => {
      setUser(profile);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    user,
    loading,
    isDemoMode: !isFirebaseConfigured,
    async register(role, email, password, profile) {
      const record = await registerUser({ role, email, password, profile });
      setUser(record);
      return record;
    },
    async login(email, password) {
      const record = await loginUser({ email, password });
      setUser(record);
      return record;
    },
    async logout() {
      await logoutUser();
      setUser(null);
    },
    refreshUser(patch) {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
