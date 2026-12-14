import type { Session, User } from './types';

export const SESSION_KEY = 'wb.session';
export const THEME_KEY = 'wb.theme';
export const LOCALE_KEY = 'wb.locale';
export const AUTH_CHANNEL = 'wb.auth';

export type AuthSignal = { type: 'logout' } | { type: 'login'; session: Session };

export function readSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed || typeof parsed.token !== 'string' || !parsed.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSession(session: Session): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
}

export function hasPermission(user: User | null, permission: string): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}

export function createAuthChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof window.BroadcastChannel !== 'function') return null;
  return new BroadcastChannel(AUTH_CHANNEL);
}

export function publishAuthSignal(channel: BroadcastChannel | null, signal: AuthSignal): void {
  channel?.postMessage(signal);
}
