import React, { useState } from 'react';
import { Lock, Mail, Sun, Moon, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginScreen() {
  const { login, admin, theme, toggleTheme } = useApp();
  const [email, setEmail] = useState(admin.email);
  const [password, setPassword] = useState(admin.password);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const res = login(email, password);
    if (!res.ok) setError(res.error);
  };

  const fillDemo = () => {
    setEmail(admin.email);
    setPassword(admin.password);
    setError('');
  };

  return (
    <div className="login-page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={toggleTheme}
        style={{ position: 'absolute', top: 20, right: 20 }}
      >
        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
      </button>

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">A</div>
          <div className="brand-title" style={{ fontSize: 20 }}>
            ATTENDIX
          </div>
          <div className="brand-subtitle" style={{ fontSize: 11, marginBottom: 14 }}>
            SMART CAMPUS
          </div>
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700 }}>Admin Portal Login</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
            Sign in to manage campus students, attendance, and analytics
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Admin Email
            </label>
            <div className="input-wrap">
              <Mail size={16} className="input-icon" />
              <input
                id="login-email"
                type="email"
                className="input input-with-icon"
                style={{ width: '100%' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@attendix.edu"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <div className="input-wrap">
              <Lock size={16} className="input-icon" />
              <input
                id="login-password"
                type="password"
                className="input input-with-icon"
                style={{ width: '100%' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px 16px', marginTop: 4 }}
          >
            <ShieldCheck size={17} />
            <span>Sign In</span>
          </button>
        </form>

        <div className="demo-hint">
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>Demo Admin Account</div>
            <div className="mono" style={{ fontSize: 11.5, marginTop: 2 }}>
              {admin.email} / {admin.password}
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={fillDemo}>
            Fill
          </button>
        </div>
      </div>
    </div>
  );
}
