import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => {
      setStats(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0]}</p>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem',
      }}>
        <div className="stat-card" style={{ borderTop: '3px solid var(--accent)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>◎</div>
          <div className="stat-value">{stats?.totalUsers ?? 0}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card" style={{ borderTop: '3px solid var(--success)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>◉</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats?.totalStores ?? 0}</div>
          <div className="stat-label">Registered Stores</div>
        </div>
        <div className="stat-card" style={{ borderTop: '3px solid var(--warning)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>★</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats?.totalRatings ?? 0}</div>
          <div className="stat-label">Ratings Submitted</div>
        </div>
      </div>

      {/* Quick links */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>
          QUICK ACTIONS
        </h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Add New User', path: '/admin/add-user', icon: '◎' },
            { label: 'Add New Store', path: '/admin/add-store', icon: '◉' },
            { label: 'View All Users', path: '/admin/users', icon: '≡' },
            { label: 'View All Stores', path: '/admin/stores', icon: '⊞' },
          ].map(a => (
            <a
              key={a.path}
              href={a.path}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.75rem 1.25rem',
                background: 'var(--bg)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontSize: '0.88rem',
                fontWeight: 500,
                textDecoration: 'none',
                transition: 'all 0.15s',
              }}
              onMouseOver={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)';
                (e.currentTarget as HTMLElement).style.color = 'var(--accent)';
              }}
              onMouseOut={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-light)';
                (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
              }}
            >
              <span>{a.icon}</span> {a.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
