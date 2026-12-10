import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { authService, setSessionExpiredHandler } from '../services';
import type { User } from '../types/auth';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const applyUser = useCallback((next: User) => {
    setUser(next);
    setStatus('authenticated');
  }, []);

  const clearUser = useCallback(() => {
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  useEffect(() => {
    let active = true;
    setSessionExpiredHandler(clearUser);
    authService
      .getMe()
      .then(({ data }) => active && applyUser(data))
      .catch(() => active && clearUser());
    return () => {
      active = false;
    };
  }, [applyUser, clearUser]);

  const login = useCallback(
    async (username: string, password: string) => {
      await authService.login({ username, password });
      const { data } = await authService.getMe();
      applyUser(data);
    },
    [applyUser],
  );

  const logout = useCallback(async () => {
    await authService.logout().catch(() => undefined);
    clearUser();
  }, [clearUser]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, logout }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
