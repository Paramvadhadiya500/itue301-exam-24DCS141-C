import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'swiftparcel-auth';

function loadInitial() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.token) return saved;
  } catch {
    /* ignore corrupt storage */
  }
  return { customer: null, token: null, role: null };
}

// Global auth state: { customer, token, role } + login() / logout()
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitial);

  const login = useCallback((customer, token) => {
    const next = { customer, token, role: customer.role };
    setAuth(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const logout = useCallback(() => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(() => ({ ...auth, login, logout }), [auth, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
