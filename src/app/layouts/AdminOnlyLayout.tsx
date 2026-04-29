import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useSessionStore } from '@/store/sessionStore';

export function AdminOnlyLayout() {
  const access = useSessionStore((s) => s.accessToken);
  const user = useSessionStore((s) => s.user);
  const location = useLocation();

  if (!access) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}
