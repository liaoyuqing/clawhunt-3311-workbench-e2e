import { Navigate, useLocation } from 'react-router-dom';
import { AppShell } from './AppShell';
import { useAuth } from '../state/auth';

export function ProtectedShell() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="empty-state" role="status">
        正在加载工作台…
      </div>
    );
  }

  if (!user) {
    const redirect = `${location.pathname}${location.search}`;
    const target = redirect && redirect !== '/' ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login';
    return <Navigate to={target} replace />;
  }

  return <AppShell />;
}
