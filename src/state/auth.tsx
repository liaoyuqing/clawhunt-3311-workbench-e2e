import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { apiGet, apiPost } from '../lib/api';
import { clearSession, createAuthChannel, publishAuthSignal, readSession, writeSession } from '../lib/session';
import type { AuthSignal } from '../lib/session';
import type { Session, User } from '../lib/types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  initializing: boolean;
  login: (username: string, password: string) => Promise<Session>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => readSession());
  const [initializing, setInitializing] = useState(true);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = createAuthChannel();
    channelRef.current = channel;
    if (!channel) return undefined;
    const onMessage = (event: MessageEvent<AuthSignal>) => {
      const signal = event.data;
      if (signal?.type === 'logout') {
        clearSession();
        setSession(null);
      } else if (signal?.type === 'login') {
        setSession(signal.session);
      }
    };
    channel.addEventListener('message', onMessage);
    return () => {
      channel.removeEventListener('message', onMessage);
      channel.close();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const stored = readSession();
    if (!stored) {
      setInitializing(false);
      return () => {
        cancelled = true;
      };
    }
    apiGet<{ user: User }>('/api/v1/auth/me', stored.token)
      .then((data) => {
        if (cancelled) return;
        const next: Session = { token: stored.token, user: data.user };
        writeSession(next);
        setSession(next);
      })
      .catch(() => {
        if (cancelled) return;
        clearSession();
        setSession(null);
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await apiPost<Session>('/api/v1/auth/login', { username, password });
    const next: Session = { token: result.token, user: result.user };
    writeSession(next);
    setSession(next);
    publishAuthSignal(channelRef.current, { type: 'login', session: next });
    return next;
  }, []);

  const logout = useCallback(async () => {
    const token = readSession()?.token;
    if (token) {
      try {
        await apiPost('/api/v1/auth/logout', undefined, token);
      } catch {
        // 退出接口失败也要清理本地会话，避免卡在登录态。
      }
    }
    clearSession();
    setSession(null);
    publishAuthSignal(channelRef.current, { type: 'logout' });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      initializing,
      login,
      logout,
    }),
    [session, initializing, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
