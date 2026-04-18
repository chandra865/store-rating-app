import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  admin: [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '◈' },
    { path: '/admin/users', label: 'Users', icon: '◎' },
    { path: '/admin/stores', label: 'Stores', icon: '◉' },
    { path: '/admin/add-user', label: 'Add User', icon: '+' },
    { path: '/admin/add-store', label: 'Add Store', icon: '＋' },
  ],
  user: [
    { path: '/stores', label: 'Browse Stores', icon: '◉' },
    { path: '/profile', label: 'My Profile', icon: '◎' },
  ],
  store_owner: [
    { path: '/owner/dashboard', label: 'My Store', icon: '◈' },
    { path: '/profile', label: 'My Profile', icon: '◎' },
  ],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = user ? navItems[user.role] || [] : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadge = user?.role === 'admin' ? 'Admin' : user?.role === 'store_owner' ? 'Store Owner' : 'User';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
      }}>
        {/* Logo */}
        <div style={{ padding: '1.5rem 1.5rem 1rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.35rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--accent)', fontSize: '1.5rem' }}>★</span> RateStore
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Logged in as</div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
          <span className={`badge badge-${user?.role}`} style={{ marginTop: '0.4rem' }}>{roleBadge}</span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {items.map((item) => (
            <NavLink key={item.path} to={item.path} style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500,
              color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              background: isActive ? 'var(--accent-dim)' : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.15s',
              fontFamily: 'var(--font-display)',
            })}>
              <span style={{ fontSize: '1rem', opacity: 0.8 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: '1rem 0.75rem', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={handleLogout}
            className="btn-ghost"
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '2rem', minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}
