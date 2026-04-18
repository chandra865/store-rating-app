import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';
import SortableTable from '../../components/SortableTable';

export default function OwnerDashboard() {
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  useEffect(() => {
    api.get('/stores/my-store').then(r => {
      setStore(r.data);
      setLoading(false);
    }).catch(err => {
      setError(err.response?.data?.message || 'Could not load store data');
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (error) return <div className="alert alert-error" style={{ maxWidth: 500 }}>{error}</div>;
  if (!store) return null;

  const handleSort = (field: string) => {
    if (sortField === field) setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    else { setSortField(field); setSortOrder('ASC'); }
  };

  const sortedRatings = [...(store.ratings || [])].sort((a, b) => {
    let aVal = a.user?.[sortField] ?? a[sortField] ?? '';
    let bVal = b.user?.[sortField] ?? b[sortField] ?? '';
    if (sortField === 'value') { aVal = a.value; bVal = b.value; }
    if (aVal < bVal) return sortOrder === 'ASC' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'ASC' ? 1 : -1;
    return 0;
  });

  const columns = [
    { key: 'user', label: 'Customer', sortable: true, render: (r: any) => (
      <div>
        <div style={{ fontWeight: 500 }}>{r.user?.name || 'Unknown'}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.user?.email}</div>
      </div>
    )},
    { key: 'value', label: 'Rating', sortable: true, render: (r: any) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <StarRating value={r.value} readonly size="sm" />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem' }}>{r.value}/5</span>
      </div>
    )},
    { key: 'createdAt', label: 'Date', sortable: true, render: (r: any) => (
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
      </span>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{store.name}</h1>
          <p className="page-subtitle">Store Dashboard</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-card" style={{ borderTop: '3px solid var(--star-filled)' }}>
          <div style={{ fontSize: '2rem' }}>★</div>
          <div className="stat-value" style={{ color: 'var(--star-filled)' }}>
            {store.avgRating !== null ? store.avgRating.toFixed(2) : '—'}
          </div>
          <div className="stat-label">Average Rating</div>
          {store.avgRating !== null && (
            <StarRating value={Math.round(store.avgRating)} readonly size="sm" />
          )}
        </div>
        <div className="stat-card" style={{ borderTop: '3px solid var(--accent)' }}>
          <div style={{ fontSize: '2rem' }}>◎</div>
          <div className="stat-value">{store.ratings?.length ?? 0}</div>
          <div className="stat-label">Total Ratings</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '2rem' }}>✉</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginTop: '0.25rem', wordBreak: 'break-all' }}>{store.email}</div>
          <div className="stat-label">Store Email</div>
        </div>
      </div>

      {/* Ratings table */}
      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700 }}>
          Customer Ratings
        </h2>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{store.ratings?.length ?? 0} total</span>
      </div>

      <SortableTable
        columns={columns}
        data={sortedRatings}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyMessage="No ratings submitted yet"
      />
    </div>
  );
}
