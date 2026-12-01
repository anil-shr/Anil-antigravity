import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { LOCAL_DEMO_CREDENTIALS, usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

export const AdminLoginPage: React.FC = () => {
  const { isAuthenticated, signIn, syncBackend } = usePortfolio();
  const navigate = useNavigate();

  useDocumentMeta('Studio CMS Sign In — Anil Shrestha', 'Private Realtime CMS authentication');

  const [email, setEmail] = useState(
    syncBackend === 'local' ? LOCAL_DEMO_CREDENTIALS.email : ''
  );
  const [password, setPassword] = useState(
    syncBackend === 'local' ? LOCAL_DEMO_CREDENTIALS.password : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await signIn(email, password);
      if (!res.ok) {
        setError(res.error || 'Authentication failed.');
      } else {
        navigate('/admin', { replace: true });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-box">
        <div style={{ marginBottom: '1.75rem' }}>
          <Link to="/" className="inline-link mono">
            <ArrowLeft size={14} />
            <span>Back to Public Portfolio</span>
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
          <Lock size={18} color="var(--accent-primary)" />
          <span className="mono" style={{ color: 'var(--accent-primary)' }}>
            PRIVATE STUDIO CMS
          </span>
        </div>

        <h1 style={{ fontSize: '1.85rem', letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
          Sign in to manage content
        </h1>
        <p className="muted-copy" style={{ fontSize: '0.925rem', marginBottom: '1.75rem' }}>
          {syncBackend === 'supabase'
            ? 'Authenticated via Supabase Auth with Row Level Security.'
            : 'Running in local realtime preview mode. Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to enable cloud Supabase Auth.'}
        </p>

        {syncBackend === 'local' && (
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '1.5rem',
            }}
          >
            <div className="mono" style={{ color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              LOCAL PREVIEW CREDENTIALS
            </div>
            <div className="mono-md">
              {LOCAL_DEMO_CREDENTIALS.email} / {LOCAL_DEMO_CREDENTIALS.password}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="form-field">
            <label htmlFor="admin-email" className="form-label">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="editorial-input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="admin-password" className="form-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              className="editorial-input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="mono" style={{ color: 'var(--status-error)' }} role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            id="admin-login-submit"
            className="btn btn-primary"
            disabled={busy}
            style={{ marginTop: '0.4rem' }}
          >
            {busy ? 'Authenticating...' : 'Enter Studio CMS'}
          </button>
        </form>
      </div>
    </div>
  );
};
