import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ADMIN,
  INITIAL_STUDENTS,
  buildInitialActivities,
  buildInitialAttendance,
} from '../data/seedData';

const STORAGE_KEY = 'attendix_smart_campus_v1';

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        students: Array.isArray(parsed.students) ? parsed.students : INITIAL_STUDENTS,
        attendance: parsed.attendance && typeof parsed.attendance === 'object' ? parsed.attendance : buildInitialAttendance(INITIAL_STUDENTS),
        admin: parsed.admin ? { ...INITIAL_ADMIN, ...parsed.admin } : INITIAL_ADMIN,
        activities: Array.isArray(parsed.activities) ? parsed.activities : buildInitialActivities(),
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        isAuthenticated: Boolean(parsed.isAuthenticated),
      };
    }
  } catch {
    // Fall back to fresh seed state
  }

  return {
    students: INITIAL_STUDENTS,
    attendance: buildInitialAttendance(INITIAL_STUDENTS),
    admin: INITIAL_ADMIN,
    activities: buildInitialActivities(),
    theme: 'dark',
    isAuthenticated: false,
  };
}

export function AppProvider({ children }) {
  const [initial] = useState(loadInitialState);
  const [students, setStudents] = useState(initial.students);
  const [attendance, setAttendance] = useState(initial.attendance);
  const [admin, setAdmin] = useState(initial.admin);
  const [activities, setActivities] = useState(initial.activities);
  const [theme, setTheme] = useState(initial.theme);
  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          students,
          attendance,
          admin,
          activities,
          theme,
          isAuthenticated,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [students, attendance, admin, activities, theme, isAuthenticated]);

  const notify = (message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const logActivity = (type, title, detail) => {
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const entry = {
      id: `act-${Date.now()}`,
      type,
      title,
      detail,
      timestamp: `Today, ${nowLabel}`,
    };
    setActivities((prev) => [entry, ...prev].slice(0, 20));
  };

  const login = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === admin.email.toLowerCase() && password === admin.password) {
      setIsAuthenticated(true);
      notify(`Welcome back, ${admin.name}`, 'success');
      return { ok: true };
    }
    return { ok: false, error: 'Invalid email or password. Please check your credentials.' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setActiveScreen('dashboard');
    notify('Signed out of Attendix', 'info');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addStudent = (studentData) => {
    const trimmedId = studentData.id.trim().toUpperCase();
    if (students.some((s) => s.id.toUpperCase() === trimmedId)) {
      return { ok: false, error: `Student ID "${trimmedId}" already exists.` };
    }
    const nextStudent = { ...studentData, id: trimmedId };
    setStudents((prev) => [nextStudent, ...prev]);
    logActivity(
      'student',
      'New student registered',
      `${nextStudent.name} (${nextStudent.id}) added to ${nextStudent.department}`
    );
    notify(`${nextStudent.name} added successfully`, 'success');
    return { ok: true };
  };

  const updateStudent = (originalId, updatedData) => {
    const trimmedId = updatedData.id.trim().toUpperCase();
    if (
      trimmedId !== originalId &&
      students.some((s) => s.id.toUpperCase() === trimmedId)
    ) {
      return { ok: false, error: `Student ID "${trimmedId}" is already in use.` };
    }

    setStudents((prev) =>
      prev.map((s) => (s.id === originalId ? { ...updatedData, id: trimmedId } : s))
    );

    if (trimmedId !== originalId) {
      setAttendance((prev) => {
        const next = {};
        Object.entries(prev).forEach(([date, map]) => {
          const copy = { ...map };
          if (copy[originalId]) {
            copy[trimmedId] = copy[originalId];
            delete copy[originalId];
          }
          next[date] = copy;
        });
        return next;
      });
    }

    logActivity(
      'student',
      'Student profile updated',
      `${updatedData.name} (${trimmedId}) record updated`
    );
    notify(`${updatedData.name} updated`, 'success');
    return { ok: true };
  };

  const deleteStudent = (studentId) => {
    const target = students.find((s) => s.id === studentId);
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    setAttendance((prev) => {
      const next = {};
      Object.entries(prev).forEach(([date, map]) => {
        const copy = { ...map };
        delete copy[studentId];
        next[date] = copy;
      });
      return next;
    });
    if (target) {
      logActivity('student', 'Student removed', `${target.name} (${target.id}) removed from roster`);
      notify(`${target.name} deleted`, 'info');
    }
  };

  const saveAttendanceForDate = (dateISO, dayRecord) => {
    setAttendance((prev) => ({
      ...prev,
      [dateISO]: { ...dayRecord },
    }));

    const vals = Object.values(dayRecord);
    const presentCount = vals.filter((v) => v === 'present').length;
    const absentCount = vals.filter((v) => v === 'absent').length;

    logActivity(
      'attendance',
      `Attendance saved for ${dateISO}`,
      `${presentCount} Present · ${absentCount} Absent`
    );
    notify(`Attendance saved for ${dateISO}`, 'success');
  };

  const updateAdminSettings = (nextAdmin) => {
    setAdmin((prev) => ({ ...prev, ...nextAdmin }));
    logActivity('settings', 'Admin settings updated', 'Profile and campus preferences saved');
    notify('Settings saved successfully', 'success');
  };

  const resetToSeedData = () => {
    setStudents(INITIAL_STUDENTS);
    setAttendance(buildInitialAttendance(INITIAL_STUDENTS));
    setActivities(buildInitialActivities());
    notify('Campus demo dataset restored', 'info');
  };

  const clearAllAttendance = () => {
    setAttendance({});
    logActivity('settings', 'Attendance history cleared', 'All date records were reset');
    notify('All attendance records cleared', 'info');
  };

  const importBackupData = (payload) => {
    if (!payload || !Array.isArray(payload.students) || typeof payload.attendance !== 'object') {
      notify('Invalid backup file format', 'error');
      return false;
    }
    setStudents(payload.students);
    setAttendance(payload.attendance);
    if (payload.admin) setAdmin((prev) => ({ ...prev, ...payload.admin }));
    logActivity('settings', 'Backup data imported', `${payload.students.length} students restored`);
    notify('Backup data imported successfully', 'success');
    return true;
  };

  return (
    <AppContext.Provider
      value={{
        students,
        attendance,
        admin,
        activities,
        theme,
        isAuthenticated,
        activeScreen,
        setActiveScreen,
        toasts,
        notify,
        logActivity,
        login,
        logout,
        toggleTheme,
        setTheme,
        addStudent,
        updateStudent,
        deleteStudent,
        saveAttendanceForDate,
        updateAdminSettings,
        resetToSeedData,
        clearAllAttendance,
        importBackupData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
