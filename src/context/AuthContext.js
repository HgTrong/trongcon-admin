import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const AUTH_KEY = 'trongcon_admin_auth';

function isSuperSession(session) {
  if (!session?.token || !session.user) return false;
  const roles = session.user.roles || [];
  return roles.includes('super');
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      localStorage.removeItem('auth_user');
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isSuperSession(parsed)) {
          setSession(parsed);
        } else {
          localStorage.removeItem(AUTH_KEY);
        }
      }
    } catch {
      localStorage.removeItem(AUTH_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      session,
      authUser: session?.user ?? null,
      token: session?.token ?? null,
      loading,
      login: (next) => {
        if (!isSuperSession(next)) {
          localStorage.removeItem(AUTH_KEY);
          setSession(null);
          return;
        }
        localStorage.setItem(AUTH_KEY, JSON.stringify(next));
        setSession(next);
      },
      logout: () => {
        localStorage.removeItem(AUTH_KEY);
        setSession(null);
      },
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
