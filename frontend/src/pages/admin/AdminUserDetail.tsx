import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

export default function AdminUserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/users/${id}`).then(r => {
      setUser(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <div className="empty-state"><p>User not found</p></div>;

  return (
    <div style={{ maxWidth: 600 }}>
      <div className="page-header">
        <div>
          <button className="btn-ghost btn-sm" onClick={() => navigate('/admin/users')} style={{ marginBottom: '1rem' }}>
            ← Back to Users
          </button>
          <h1 className="page-title">User Details</h1>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--accent-dim)', border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent)',
          }}>
            {user.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem' }}>{user.name}</div>
            <span className={`badge badge-${user.role}`}>{user.role.replace('_', ' ')}</span>
          </div>
        </div>

        <div style={{ height: 1, background: 'var(--border)' }} />

        {/* Fields */}
        {[
          { label: 'Email', value: user.email },
          { label: 'Address', value: user.address || 'Not provided' },
          { label: 'Role', value: user.role.replace('_', ' ') },
          { label: 'Member Since', value: new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
        ].map(field => (
          <div key={field.label}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{field.label}</div>
            <div style={{ fontSize: '0.95rem' }}>{field.value}</div>
          </div>
        ))}

        {/* Store owner rating */}
        {user.role === 'store_owner' && (
          <>
            <div style={{ height: 1, background: 'var(--border)' }} />
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Store Rating</div>
              {user.avgRating !== null ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <StarRating value={Math.round(user.avgRating)} readonly size="lg" />
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.4rem' }}>
                    {user.avgRating.toFixed(1)}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>/ 5.0</span>
                </div>
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No ratings yet</span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
