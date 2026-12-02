import React, { useState } from 'react';
import { GraduationCap, Lock, Moon, Save, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function StudentProfileScreen() {
  const { currentStudent, theme, setTheme, updateStudentPassword } = useApp();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  if (!currentStudent) return null;

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!newPassword.trim()) {
      setError('Please enter a new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    updateStudentPassword(currentStudent.id, newPassword);
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <form onSubmit={handlePasswordSubmit}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Profile & Preferences</h1>
          <p className="page-subtitle">
            View your academic enrollment details, update your password, and set theme preferences
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <GraduationCap size={18} color="var(--primary)" />
              <div>
                <h2 className="card-title">Academic Details</h2>
                <p className="card-subtitle">Managed by Smart Campus Staff</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input className="input mono" value={currentStudent.id} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="input" value={currentStudent.name} disabled />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Student Email</label>
              <input className="input" value={currentStudent.email} disabled />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="input" value={currentStudent.department} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Academic Year</label>
                <input className="input" value={currentStudent.year} disabled />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Lock size={18} color="var(--secondary)" />
              <div>
                <h2 className="card-title">Account Password & Appearance</h2>
                <p className="card-subtitle">Change your login password or switch display theme</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">New Student Password</label>
              <input
                type="password"
                className="input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 12,
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {theme === 'dark' ? (
                  <Moon size={18} color="var(--primary)" />
                ) : (
                  <Sun size={18} color="var(--warning)" />
                )}
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                    {theme === 'dark' ? 'Premium Dark Mode' : 'Crisp Light Mode'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Toggle light or dark interface theme
                  </div>
                </div>
              </div>
              <button
                type="button"
                className={`toggle-switch ${theme === 'dark' ? 'on' : ''}`}
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label="Toggle dark mode"
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="form-error" style={{ marginTop: 14 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
        <button type="submit" className="btn btn-primary">
          <Save size={17} />
          <span>Save Changes</span>
        </button>
      </div>
    </form>
  );
}
