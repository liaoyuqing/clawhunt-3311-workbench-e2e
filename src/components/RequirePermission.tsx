import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../state/auth';
import { hasPermission } from '../lib/session';

export function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const { user } = useAuth();
  if (!hasPermission(user, permission)) {
    return <Navigate to="/403" replace />;
  }
  return <>{children}</>;
}
