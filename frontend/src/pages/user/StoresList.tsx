import React, { useEffect, useState, useCallback } from 'react';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';
import { getErrorMessage } from '../../utils/validation';

interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  avgRating: number | null;
  userRating: number | null;
}

function RatingModal({ store, onClose, onSaved }: { store: Store; onClose: () => void; onSaved: () => void }) {
  const [value, setValue] = useState<number>(store.userRating || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!value) { setError('Please select a rating'); return; }
    setLoading(true);
    try {
      await api.post(`/ratings/stores/${store.id}`, { value });
      onSaved();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">
          {store.userRating ? 'Update Your Rating' : 'Rate This Store'}
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {store.name}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <StarRating value={value} onChange={setValue} size="lg" />
          {value > 0 && (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][value]} — {value}/5
            </div>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading || !value}>
            {loading ? 'Saving...' : store.userRating ? 'Update Rating' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StoresList() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [ratingModal, setRatingModal] = useState<Store | null>(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { sortField, sortOrder };
      if (filters.name) params.name = filters.name;
      if (filters.address) params.address = filters.address;
      const res = await api.get('/stores', { params });
      setStores(res.data);
    } finally {
      setLoading(false);
    }
  }, [filters, sortField, sortOrder]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const toggleSort = (field: string) => {
    if (sortField === field) setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    else { setSortField(field); setSortOrder('ASC'); }
  };

  return (
    <div>
      {ratingModal && (
        <RatingModal
          store={ratingModal}
          onClose={() => setRatingModal(null)}
          onSaved={fetchStores}
        />
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Stores</h1>
          <p className="page-subtitle">Discover and rate stores on the platform</p>
        </div>
      </div>

      <div className="filters-bar">
        <input placeholder="Search by store name..." value={filters.name} onChange={e => setFilters(f => ({ ...f, name: e.target.value }))} />
        <input placeholder="Search by address..." value={filters.address} onChange={e => setFilters(f => ({ ...f, address: e.target.value }))} />
        <select value={`${sortField}-${sortOrder}`} onChange={e => {
          const [f, o] = e.target.value.split('-');
          setSortField(f);
          setSortOrder(o as 'ASC' | 'DESC');
        }}>
          <option value="createdAt-DESC">Newest first</option>
          <option value="createdAt-ASC">Oldest first</option>
          <option value="name-ASC">Name A–Z</option>
          <option value="name-DESC">Name Z–A</option>
        </select>
      </div>

      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center' }}><div className="spinner" /></div>
      ) : stores.length === 0 ? (
        <div className="empty-state">
          <div className="icon">◉</div>
          <p>No stores found. Try adjusting your search.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {stores.map(store => (
            <div key={store.id} className="card" style={{
              display: 'flex', flexDirection: 'column', gap: '1rem',
              transition: 'border-color 0.2s, transform 0.2s',
              cursor: 'default',
            }}
              onMouseOver={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-light)';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
              }}
              onMouseOut={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              }}
            >
              {/* Store header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-dim)', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.2rem', color: 'var(--accent)',
                }}>◉</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: '0.15rem' }}>
                    {store.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {store.address || 'Address not provided'}
                  </div>
                </div>
              </div>

              {/* Overall rating */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>OVERALL RATING</div>
                  {store.avgRating !== null ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <StarRating value={Math.round(store.avgRating)} readonly size="sm" />
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                        {store.avgRating.toFixed(1)}
                      </span>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No ratings yet</span>
                  )}
                </div>
                {store.userRating !== null && (
                  <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>YOUR RATING</div>
                    <StarRating value={store.userRating} readonly size="sm" />
                  </div>
                )}
              </div>

              {/* Action */}
              <button
                className={store.userRating ? 'btn-ghost' : 'btn-primary'}
                style={{ width: '100%' }}
                onClick={() => setRatingModal(store)}
              >
                {store.userRating ? '✎ Modify Rating' : '★ Rate This Store'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
