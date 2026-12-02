import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Sun,
  Moon,
  ShieldCheck,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginScreen() {
  const { login, admin, students, theme, toggleTheme } = useApp();
  const [loginRole, setLoginRole] = useState('staff');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const demoStudent = students[0] || {
    email: 'aarav.sharma@attendix.edu',
    password: 'student123',
  };

  const handleRoleSwitch = (nextRole) => {
    setLoginRole(nextRole);
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const res = login(email, password, loginRole);
    if (!res.ok) setError(res.error);
  };

  const fillDemo = () => {
    if (loginRole === 'staff') {
      setEmail(admin.email);
      setPassword(admin.password);
    } else {
      setEmail(demoStudent.email);
      setPassword(demoStudent.password || 'student123');
    }
    setError('');
  };

  const isStaff = loginRole === 'staff';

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
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700 }}>
            {isStaff ? 'Staff Portal Login' : 'Student Portal Login'}
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
            {isStaff
              ? 'Sign in with your staff email and password to manage campus attendance'
              : 'Sign in with your student email and password to view your attendance'}
          </p>
        </div>

        {/* Separate Staff & Student Role Selector */}
        <div
          className="segmented"
          role="tablist"
          aria-label="Login Portal Type"
          style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: 18 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={isStaff}
            className={`segmented-btn ${isStaff ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '9px 12px' }}
            onClick={() => handleRoleSwitch('staff')}
          >
            <Briefcase size={15} />
            <span>Staff Login</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isStaff}
            className={`segmented-btn ${!isStaff ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '9px 12px' }}
            onClick={() => handleRoleSwitch('student')}
          >
            <GraduationCap size={15} />
            <span>Student Login</span>
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              {isStaff ? 'Staff Email' : 'Student Email'}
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
                placeholder={isStaff ? 'staff@attendix.edu' : 'aarav.sharma@attendix.edu'}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              {isStaff ? 'Staff Password' : 'Student Password'}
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
                placeholder={isStaff ? 'Enter staff password' : 'Enter student password'}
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
            <span>{isStaff ? 'Sign In as Staff' : 'Sign In as Student'}</span>
          </button>
        </form>

        <div className="demo-hint">
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
              {isStaff ? 'Demo Staff Account' : 'Demo Student Account'}
            </div>
            <div className="mono" style={{ fontSize: 11.5, marginTop: 2, wordBreak: 'break-all' }}>
              {isStaff
                ? `${admin.email} / ${admin.password}`
                : `${demoStudent.email} / ${demoStudent.password || 'student123'}`}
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
