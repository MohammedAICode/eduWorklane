import { Navigate, Outlet } from 'react-router-dom';
import { PageLoader } from '../components/PageLoader/PageLoader';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../hooks/useAuth';

export function PublicRoute() {
  const { status } = useAuth();

  if (status === 'loading') return <PageLoader />;
  if (status === 'authenticated') return <Navigate to={ROUTES.TENANTS} replace />;
  return <Outlet />;
}
