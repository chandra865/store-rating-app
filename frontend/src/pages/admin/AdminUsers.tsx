import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import SortableTable from '../../components/SortableTable';

export default function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { sortField, sortOrder };
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      if (filters.role) params.role = filters.role;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data);
    } finally {
      setLoading(false);
    }
  }, [filters, sortField, sortOrder]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortField(field);
      setSortOrder('ASC');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (r: any) => (
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        {r.address || '—'}
      </span>
    )},
    { key: 'role', label: 'Role', sortable: true, render: (r: any) => (
      <span className={`badge badge-${r.role}`}>{r.role.replace('_', ' ')}</span>
    )},
    { key: 'actions', label: '', render: (r: any) => (
      <button
        className="btn-ghost btn-sm"
        onClick={() => navigate(`/admin/users/${r.id}`)}
      >
        View →
      </button>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{users.length} user{users.length !== 1 ? 's' : ''} found</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/admin/add-user')}>
          + Add User
        </button>
      </div>

      <div className="filters-bar">
        <input placeholder="Filter by name..." value={filters.name} onChange={e => setFilters(f => ({ ...f, name: e.target.value }))} />
        <input placeholder="Filter by email..." value={filters.email} onChange={e => setFilters(f => ({ ...f, email: e.target.value }))} />
        <input placeholder="Filter by address..." value={filters.address} onChange={e => setFilters(f => ({ ...f, address: e.target.value }))} />
        <select value={filters.role} onChange={e => setFilters(f => ({ ...f, role: e.target.value }))}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center' }}><div className="spinner" /></div>
      ) : (
        <SortableTable
          columns={columns}
          data={users}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          emptyMessage="No users found matching your filters"
        />
      )}
    </div>
  );
}
