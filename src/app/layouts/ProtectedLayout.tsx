import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useSessionStore } from '@/store/sessionStore';

export function ProtectedLayout() {
  const access = useSessionStore((s) => s.accessToken);
  const location = useLocation();

  if (!access) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return <Outlet />;
}
