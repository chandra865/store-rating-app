import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import SortableTable from '../../components/SortableTable';
import StarRating from '../../components/StarRating';

export default function AdminStores() {
  const navigate = useNavigate();
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { sortField, sortOrder };
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      const res = await api.get('/admin/stores', { params });
      setStores(res.data);
    } finally {
      setLoading(false);
    }
  }, [filters, sortField, sortOrder]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleSort = (field: string) => {
    if (sortField === field) setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    else { setSortField(field); setSortOrder('ASC'); }
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (r: any) => (
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{r.address || '—'}</span>
    )},
    { key: 'avgRating', label: 'Rating', render: (r: any) => (
      r.avgRating !== null ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <StarRating value={Math.round(r.avgRating)} readonly size="sm" />
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {r.avgRating.toFixed(1)}
          </span>
        </div>
      ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No ratings</span>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">{stores.length} store{stores.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/admin/add-store')}>
          + Add Store
        </button>
      </div>

      <div className="filters-bar">
        <input placeholder="Filter by name..." value={filters.name} onChange={e => setFilters(f => ({ ...f, name: e.target.value }))} />
        <input placeholder="Filter by email..." value={filters.email} onChange={e => setFilters(f => ({ ...f, email: e.target.value }))} />
        <input placeholder="Filter by address..." value={filters.address} onChange={e => setFilters(f => ({ ...f, address: e.target.value }))} />
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center' }}><div className="spinner" /></div>
      ) : (
        <SortableTable
          columns={columns}
          data={stores}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          emptyMessage="No stores found"
        />
      )}
    </div>
  );
}
