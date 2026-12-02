import React, { useRef, useState } from 'react';
import {
  Save,
  Sun,
  Moon,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  UserCheck,
  Shield,
  Database,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SettingsScreen() {
  const {
    admin,
    theme,
    setTheme,
    students,
    attendance,
    updateAdminSettings,
    resetToSeedData,
    clearAllAttendance,
    importBackupData,
    notify,
  } = useApp();

  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [role, setRole] = useState(admin.role);
  const [campus, setCampus] = useState(admin.campus);
  const [threshold, setThreshold] = useState(admin.lowAttendanceThreshold || 75);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleSaveChanges = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Admin name and email cannot be empty.');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    const parsedThreshold = Math.max(10, Math.min(100, Number(threshold) || 75));

    updateAdminSettings({
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Administrator',
      campus: campus.trim() || 'Smart Campus',
      lowAttendanceThreshold: parsedThreshold,
      ...(newPassword ? { password: newPassword } : {}),
    });

    setNewPassword('');
    setConfirmPassword('');
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      students,
      attendance,
      admin: {
        name: admin.name,
        email: admin.email,
        role: admin.role,
        campus: admin.campus,
        lowAttendanceThreshold: admin.lowAttendanceThreshold,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendix-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('JSON backup downloaded', 'success');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        importBackupData(parsed);
      } catch {
        notify('Could not parse backup JSON file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <form onSubmit={handleSaveChanges}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings & Administration</h1>
          <p className="page-subtitle">
            Manage admin profile, account credentials, theme preferences, and campus data
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Admin Profile */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <UserCheck size={18} color="var(--primary)" />
              <div>
                <h2 className="card-title">Staff / Admin Profile</h2>
                <p className="card-subtitle">Displayed across the sidebar and exported reports</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Staff Email</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Role Title</label>
                <input
                  className="input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Campus Name</label>
                <input
                  className="input"
                  value={campus}
                  onChange={(e) => setCampus(e.target.value)}
                  style={{ minWidth: 0, width: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Account Security & Preferences */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Shield size={18} color="var(--secondary)" />
              <div>
                <h2 className="card-title">Account & Preferences</h2>
                <p className="card-subtitle">Password, dark/light appearance, and alert threshold</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">New Password (Optional)</label>
                <input
                  type="password"
                  className="input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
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
            </div>

            <div className="form-group">
              <label className="form-label">Low Attendance Alert Threshold (%)</label>
              <input
                type="number"
                min={10}
                max={100}
                className="input mono"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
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
                    Switch between dark and light interface themes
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

        {/* Data Management */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Database size={18} color="var(--present)" />
              <div>
                <h2 className="card-title">Data Management</h2>
                <p className="card-subtitle">
                  Backup local campus storage, restore snapshots, or reset sample records (
                  {students.length} students · {Object.keys(attendance).length} attendance days stored)
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={handleExportJSON}>
              <Download size={16} />
              <span>Export JSON Backup</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              <span>Restore JSON Backup</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                if (window.confirm('Restore default Smart Campus demo students & 14-day attendance?')) {
                  resetToSeedData();
                }
              }}
            >
              <RotateCcw size={16} />
              <span>Reset Sample Data</span>
            </button>

            <button
              type="button"
              className="btn btn-danger-soft"
              onClick={() => {
                if (window.confirm('Clear all saved attendance dates? Student roster will remain.')) {
                  clearAllAttendance();
                }
              }}
            >
              <Trash2 size={16} />
              <span>Clear Attendance Records</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="form-error" style={{ marginTop: 14 }}>
          {error}
        </div>
      )}

      {/* Save Changes Button placed at Bottom-Right */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: 22,
        }}
      >
        <button type="submit" className="btn btn-primary">
          <Save size={17} />
          <span>Save Changes</span>
        </button>
      </div>
    </form>
  );
}
