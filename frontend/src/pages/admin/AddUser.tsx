import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { validators, getErrorMessage } from '../../utils/validation';

export default function AddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    errs.name = validators.name(form.name);
    errs.email = validators.email(form.email);
    errs.password = validators.password(form.password);
    errs.address = validators.address(form.address);
    if (!form.role) errs.role = 'Role is required';
    setErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(''); setSuccess('');
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post('/admin/users', form);
      setSuccess('User created successfully!');
      setForm({ name: '', email: '', address: '', password: '', role: 'user' });
      setErrors({});
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <div style={{ marginBottom: '2rem' }}>
        <button className="btn-ghost btn-sm" onClick={() => navigate('/admin/users')} style={{ marginBottom: '1rem' }}>
          ← Back to Users
        </button>
        <h1 className="page-title">Add New User</h1>
        <p className="page-subtitle">Create a new user account on the platform</p>
      </div>

      <div className="card" style={{ padding: '2rem' }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name <span style={{ color: 'var(--text-muted)' }}>(20–60 chars)</span></label>
            <input placeholder="Enter full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" placeholder="user@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Address <span style={{ color: 'var(--text-muted)' }}>(max 400 chars)</span></label>
            <textarea rows={3} placeholder="Full address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} style={{ resize: 'vertical' }} />
            {errors.address && <span className="form-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Password <span style={{ color: 'var(--text-muted)' }}>(8–16 chars, 1 uppercase, 1 special)</span></label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
              <option value="store_owner">Store Owner</option>
            </select>
            {errors.role && <span className="form-error">{errors.role}</span>}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Creating...' : 'Create User'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => navigate('/admin/users')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
