import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { validators, getErrorMessage } from '../../utils/validation';

export default function AddStore() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    errs.name = validators.name(form.name);
    errs.email = validators.email(form.email);
    errs.address = validators.address(form.address);
    setErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(''); setSuccess('');
    if (!validate()) return;
    setLoading(true);
    try {
      const payload: any = { name: form.name, email: form.email, address: form.address };
      if (form.ownerId.trim()) payload.ownerId = form.ownerId.trim();
      await api.post('/admin/stores', payload);
      setSuccess('Store created successfully!');
      setForm({ name: '', email: '', address: '', ownerId: '' });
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
        <button className="btn-ghost btn-sm" onClick={() => navigate('/admin/stores')} style={{ marginBottom: '1rem' }}>
          ← Back to Stores
        </button>
        <h1 className="page-title">Add New Store</h1>
        <p className="page-subtitle">Register a new store on the platform</p>
      </div>

      <div className="card" style={{ padding: '2rem' }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="form-group">
            <label className="form-label">Store Name <span style={{ color: 'var(--text-muted)' }}>(20–60 chars)</span></label>
            <input placeholder="Enter store name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Store Email</label>
            <input type="email" placeholder="store@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Address <span style={{ color: 'var(--text-muted)' }}>(max 400 chars)</span></label>
            <textarea rows={3} placeholder="Store address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} style={{ resize: 'vertical' }} />
            {errors.address && <span className="form-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Owner User ID <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
            <input placeholder="Paste user UUID to assign as owner" value={form.ownerId} onChange={e => setForm({ ...form, ownerId: e.target.value })} />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              The user's role will be changed to Store Owner automatically.
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Creating...' : 'Create Store'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => navigate('/admin/stores')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
