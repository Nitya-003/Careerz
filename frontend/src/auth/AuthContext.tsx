import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { AuthContext, AuthUser, LoginInput, RegisterInput } from './context';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const res = await apiFetch<{ user: AuthUser }>('/api/auth/me');
        if (active) {
          setUser(res.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<AuthUser> => {
    const res = await apiFetch<{ user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<AuthUser> => {
    const res = await apiFetch<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await apiFetch<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    });
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
