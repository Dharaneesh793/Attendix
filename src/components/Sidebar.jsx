import React from 'react';
import {
  LayoutGrid,
  Users,
  CheckSquare,
  FileBarChart2,
  Settings,
  LogOut,
  Sun,
  Moon,
  X,
  UserCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getStudentStats } from '../utils/attendanceUtils';

const STAFF_WORKSPACE_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CheckSquare },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
];

const STUDENT_NAV = [
  { id: 'student-dashboard', label: 'My Attendance', icon: LayoutGrid },
  { id: 'student-profile', label: 'My Profile', icon: UserCircle2 },
];

export default function Sidebar({ isOpen, onClose }) {
  const {
    activeScreen,
    setActiveScreen,
    authRole,
    currentStudent,
    admin,
    theme,
    toggleTheme,
    logout,
    students,
    attendance,
  } = useApp();

  const isStudent = authRole === 'student' && currentStudent;

  const lowCount = students.filter(
    (s) => getStudentStats(s.id, attendance, null, admin.lowAttendanceThreshold).isLow
  ).length;

  const profileName = isStudent ? currentStudent.name : admin.name;
  const profileSub = isStudent
    ? `${currentStudent.id} · ${currentStudent.department}`
    : admin.role || 'Staff / Administrator';

  const initials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleNav = (id) => {
    setActiveScreen(id);
    if (onClose) onClose();
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-logo">A</div>
            <div>
              <div className="brand-title">ATTENDIX</div>
              <div className="brand-subtitle">SMART CAMPUS</div>
            </div>
          </div>
          {isOpen && (
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary Navigation">
          {isStudent ? (
            <div>
              <div className="nav-section-label">STUDENT PORTAL</div>
              <div className="nav-list">
                {STUDENT_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => handleNav(item.id)}
                    >
                      <span className="nav-item-left">
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className="nav-section-label">WORKSPACE</div>
                <div className="nav-list">
                  {STAFF_WORKSPACE_NAV.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`nav-item ${isActive ? 'active' : ''}`}
                        onClick={() => handleNav(item.id)}
                      >
                        <span className="nav-item-left">
                          <Icon size={18} />
                          <span>{item.label}</span>
                        </span>
                        {item.id === 'reports' && lowCount > 0 && (
                          <span className="nav-badge" title="Students below 75% attendance">
                            {lowCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="nav-section-label">PREFERENCES</div>
                <div className="nav-list">
                  <button
                    type="button"
                    className={`nav-item ${activeScreen === 'settings' ? 'active' : ''}`}
                    onClick={() => handleNav('settings')}
                  >
                    <span className="nav-item-left">
                      <Settings size={18} />
                      <span>Settings</span>
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-profile-card">
            <div className="admin-avatar">{initials || 'AT'}</div>
            <div className="admin-meta">
              <div className="admin-name">{profileName}</div>
              <div className="admin-role">{profileSub}</div>
            </div>
          </div>

          <div className="sidebar-actions-row">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ flex: 1 }}
              onClick={toggleTheme}
              title="Toggle Dark / Light Mode"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              style={{ flex: 1 }}
              onClick={logout}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
