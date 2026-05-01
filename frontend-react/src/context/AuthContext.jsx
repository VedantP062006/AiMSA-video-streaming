import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        return data;
      }
    } catch (_) {}
    setUser(null);
    setLoading(false);
    return null;
  }, []);

  useEffect(() => {
    checkAuth().finally(() => setLoading(false));
  }, [checkAuth]);

  const login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data);
    }
    return { ok: res.ok, data };
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
  };

  // ── President-only: Member Management ──────────────
  const getMembers = async () => {
    const res = await fetch('/api/auth/members', { credentials: 'include' });
    return { ok: res.ok, data: await res.json() };
  };

  const addMember = async (name, email, password) => {
    const res = await fetch('/api/auth/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, email, password })
    });
    return { ok: res.ok, data: await res.json() };
  };

  const updateMemberStatus = async (id, status) => {
    const res = await fetch(`/api/auth/members/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status })
    });
    return { ok: res.ok, data: await res.json() };
  };

  const deleteMember = async (id) => {
    const res = await fetch(`/api/auth/members/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    return { ok: res.ok, data: await res.json() };
  };

  // ── President Account Management ───────────────────
  const getPresident = async () => {
    const res = await fetch('/api/auth/president', { credentials: 'include' });
    return { ok: res.ok, data: await res.json() };
  };

  const updatePresident = async (name, email, currentPassword, newPassword) => {
    const res = await fetch('/api/auth/president', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, email, currentPassword, newPassword: newPassword || undefined })
    });
    const data = await res.json();
    if (res.ok) {
      // Refresh user state with updated name
      await checkAuth();
    }
    return { ok: res.ok, data };
  };

  const isPresident = user?.role === 'president';
  const isMember = user?.role === 'club_member' || isPresident;

  return (
    <AuthContext.Provider value={{
      user, loading, login, logout, checkAuth,
      isPresident, isMember,
      getMembers, addMember, updateMemberStatus, deleteMember,
      getPresident, updatePresident
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
