import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import { AdminLayout } from './AdminLayout';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminNewsPage } from './pages/AdminNewsPage';
import { AdminNewsEditPage } from './pages/AdminNewsEditPage';
import { AdminNewsPreviewPage } from './pages/AdminNewsPreviewPage';
import { AdminResourcesPage } from './pages/AdminResourcesPage';
import { AdminResourceEditPage } from './pages/AdminResourceEditPage';
import { AdminMediaPage } from './pages/AdminMediaPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';

function AdminProtected({ children }: { children: ReactNode }) {
  const { user, loading } = useAdminAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        Loading admin…
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route
        element={
          <AdminProtected>
            <AdminLayout />
          </AdminProtected>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="news" element={<AdminNewsPage />} />
        <Route path="news/new" element={<AdminNewsEditPage />} />
        <Route path="news/:id/preview" element={<AdminNewsPreviewPage />} />
        <Route path="news/:id" element={<AdminNewsEditPage />} />
        <Route path="resources" element={<AdminResourcesPage />} />
        <Route path="resources/new" element={<AdminResourceEditPage />} />
        <Route path="resources/:id" element={<AdminResourceEditPage />} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminRoutes />
    </AdminAuthProvider>
  );
}
