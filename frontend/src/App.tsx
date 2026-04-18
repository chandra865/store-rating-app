import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import './styles/global.css';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminStores from './pages/admin/AdminStores';
import AddUser from './pages/admin/AddUser';
import AddStore from './pages/admin/AddStore';

// User
import StoresList from './pages/user/StoresList';

// Owner
import OwnerDashboard from './pages/owner/OwnerDashboard';

// Shared
import ProfilePage from './pages/shared/ProfilePage';

function RootRedirect() {
  const { user, loading } = useAuth();
  console.log('RootRedirect - user:', user, 'loading:', loading);
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) {
    console.log('RootRedirect - no user, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  const redirects: Record<string, string> = {
    admin: '/admin/dashboard',
    user: '/stores',
    store_owner: '/owner/dashboard',
  };
  const target = redirects[user.role] || '/login';
  console.log('RootRedirect - redirecting to:', target);
  return <Navigate to={target} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute roles={['admin']}>
          <Layout>
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="users/:id" element={<AdminUserDetail />} />
              <Route path="stores" element={<AdminStores />} />
              <Route path="add-user" element={<AddUser />} />
              <Route path="add-store" element={<AddStore />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Normal user routes */}
      <Route path="/stores" element={
        <ProtectedRoute roles={['user']}>
          <Layout><StoresList /></Layout>
        </ProtectedRoute>
      } />

      {/* Store owner routes */}
      <Route path="/owner/*" element={
        <ProtectedRoute roles={['store_owner']}>
          <Layout>
            <Routes>
              <Route path="dashboard" element={<OwnerDashboard />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Shared routes */}
      <Route path="/profile" element={
        <ProtectedRoute roles={['user', 'store_owner', 'admin']}>
          <Layout><ProfilePage /></Layout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
