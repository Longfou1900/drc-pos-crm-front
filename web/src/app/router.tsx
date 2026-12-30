import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminLayout } from '../features/admin/AdminLayout';
import { AuditPage } from '../features/admin/AuditPage';
import { DashboardPage } from '../features/admin/DashboardPage';
import { OrdersPage } from '../features/admin/OrdersPage';
import { PosPage } from '../features/admin/PosPage';
import { RolesPage } from '../features/admin/RolesPage';
import { LoginPage, RegisterPage, VerifyEmailPage } from '../features/auth/AuthPages';
import { isStaff, useAuth } from '../features/auth/auth-store';
import { CartPage } from '../features/store/CartPage';
import { ComparePage } from '../features/store/ComparePage';
import { HomePage } from '../features/store/HomePage';
import { ProductPage } from '../features/store/ProductPage';
import { ShopPage } from '../features/store/ShopPage';
import { StoreLayout } from '../features/store/StoreLayout';
import { TrackPage } from '../features/store/TrackPage';
import { ReactNode } from 'react';

function RequireStaff() {
  const user = useAuth(s => s.user);
  const loc = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (!isStaff(user)) return <Navigate to="/" replace />;
  return <Outlet />;
}

// function RequirePermission({ perm, children }: { perm: string; children: JSX.Element }) {
function RequirePermission({ perm, children, }: { perm: string; children: ReactNode;}) {
  const can = useAuth(s => s.can);
  const { t } = useTranslation();
  return can(perm) ? children : <p role="alert" className="p-6 text-sm text-danger">{t('admin.noAccess')}</p>;
}

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/shop', element: <ShopPage /> },
      { path: '/product/:id', element: <ProductPage /> },
      { path: '/compare', element: <ComparePage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/track', element: <TrackPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/verify-email', element: <VerifyEmailPage /> },
    ],
  },
  {
    path: '/admin',
    element: <RequireStaff />,
    children: [{
      element: <AdminLayout />,
      children: [
        { index: true, element: <RequirePermission perm="dashboard.read"><DashboardPage /></RequirePermission> },
        { path: 'pos', element: <RequirePermission perm="pos.sell"><PosPage /></RequirePermission> },
        { path: 'orders', element: <RequirePermission perm="order.read"><OrdersPage /></RequirePermission> },
        { path: 'roles', element: <RequirePermission perm="role.manage"><RolesPage /></RequirePermission> },
        { path: 'audit', element: <RequirePermission perm="audit.read"><AuditPage /></RequirePermission> },
      ],
    }],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
