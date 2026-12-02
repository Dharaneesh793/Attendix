import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import StudentsScreen from './screens/StudentsScreen';
import AttendanceScreen from './screens/AttendanceScreen';
import ReportsScreen from './screens/ReportsScreen';
import SettingsScreen from './screens/SettingsScreen';
import StudentDashboardScreen from './screens/StudentDashboardScreen';
import StudentProfileScreen from './screens/StudentProfileScreen';

function AppShell() {
  const { isAuthenticated, authRole, activeScreen } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toast />
      </>
    );
  }

  const renderScreen = () => {
    if (authRole === 'student') {
      return activeScreen === 'student-profile' ? (
        <StudentProfileScreen />
      ) : (
        <StudentDashboardScreen />
      );
    }

    switch (activeScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'students':
        return <StudentsScreen />;
      case 'attendance':
        return <AttendanceScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        <header className="mobile-topbar">
          <div className="brand-lockup">
            <div className="brand-logo" style={{ width: 32, height: 32, fontSize: 15 }}>
              A
            </div>
            <div>
              <div className="brand-title" style={{ fontSize: 14 }}>
                ATTENDIX
              </div>
              <div className="brand-subtitle" style={{ fontSize: 9 }}>
                SMART CAMPUS
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="main-content">{renderScreen()}</main>
      </div>

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
