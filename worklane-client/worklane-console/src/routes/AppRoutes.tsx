import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/AppShell/AppShell';
import { ROUTES } from '../constants/routes';
import { LoginPage } from '../pages/LoginPage/LoginPage';
import { OwnersPage } from '../pages/OwnersPage/OwnersPage';
import { TenantsPage } from '../pages/TenantsPage/TenantsPage';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path={ROUTES.TENANTS} element={<TenantsPage />} />
          <Route path={ROUTES.OWNERS} element={<OwnersPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={ROUTES.TENANTS} replace />} />
    </Routes>
  );
}
