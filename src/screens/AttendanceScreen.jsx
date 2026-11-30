import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCheck,
  Save,
  Check,
  X,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, getTodayISO, shiftDateISO } from '../data/seedData';
import { formatFullDate, getStudentStats } from '../utils/attendanceUtils';

export default function AttendanceScreen() {
  const { students, attendance, admin, saveAttendanceForDate } = useApp();
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [draftMap, setDraftMap] = useState({});
  const [dirty, setDirty] = useState(false);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  useEffect(() => {
    setDraftMap(attendance[selectedDate] ? { ...attendance[selectedDate] } : {});
    setDirty(false);
  }, [selectedDate, attendance]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'ALL' || s.department === deptFilter;
      return matchesSearch && matchesDept;
    });
  }, [students, search, deptFilter]);

  const summary = useMemo(() => {
    let present = 0;
    let absent = 0;
    let unmarked = 0;
    students.forEach((s) => {
      const val = draftMap[s.id];
      if (val === 'present') present += 1;
      else if (val === 'absent') absent += 1;
      else unmarked += 1;
    });
    const marked = present + absent;
    const pct = marked > 0 ? ((present / marked) * 100).toFixed(1) : '0.0';
    return { present, absent, unmarked, pct };
  }, [students, draftMap]);

  const markStudent = (studentId, status) => {
    setDraftMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
    setDirty(true);
  };

  const handleMarkAllPresent = () => {
    const next = { ...draftMap };
    filteredStudents.forEach((s) => {
      next[s.id] = 'present';
    });
    setDraftMap(next);
    setDirty(true);
  };

  const handleSave = () => {
    saveAttendanceForDate(selectedDate, draftMap);
    setDirty(false);
  };

  const todayISO = getTodayISO();
  const yesterdayISO = shiftDateISO(todayISO, -1);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Attendance</h1>
          <p className="page-subtitle">
            Mark present or absent for {formatFullDate(selectedDate)}
          </p>
        </div>
      </div>

      {/* Top Toolbar: Select Date on Top-Left, Mark All Present & Save Attendance on Top-Right */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div className="toolbar-group">
            <div className="form-group">
              <label className="form-label" htmlFor="attendance-date">
                Select Date
              </label>
              <div className="input-wrap">
                <Calendar size={16} className="input-icon" />
                <input
                  id="attendance-date"
                  type="date"
                  className="input input-with-icon"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, alignSelf: 'flex-end' }}>
              <button
                type="button"
                className={`btn btn-sm ${
                  selectedDate === todayISO ? 'btn-secondary' : 'btn-ghost'
                }`}
                onClick={() => setSelectedDate(todayISO)}
              >
                Today
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  selectedDate === yesterdayISO ? 'btn-secondary' : 'btn-ghost'
                }`}
                onClick={() => setSelectedDate(yesterdayISO)}
              >
                Yesterday
              </button>
            </div>
          </div>

          <div className="toolbar-group" style={{ alignSelf: 'flex-end' }}>
            {dirty && (
              <span className="badge badge-warning">Unsaved changes</span>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleMarkAllPresent}
            >
              <CheckCheck size={17} />
              <span>Mark All Present</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
            >
              <Save size={17} />
              <span>Save Attendance</span>
            </button>
          </div>
        </div>
      </div>

      {/* Attendance summary & table */}
      <div className="card">
        <div className="toolbar-row">
          <div className="toolbar-group">
            <div className="input-wrap" style={{ minWidth: 230 }}>
              <Search size={15} className="input-icon" />
              <input
                type="text"
                className="input input-with-icon"
                placeholder="Filter students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="toolbar-group">
            <span className="badge badge-present">Present: {summary.present}</span>
            <span className="badge badge-absent">Absent: {summary.absent}</span>
            {summary.unmarked > 0 && (
              <span className="badge badge-secondary">Unmarked: {summary.unmarked}</span>
            )}
            <span className="badge badge-primary mono">{summary.pct}% Today</span>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Cumulative %</th>
                <th style={{ textAlign: 'right' }}>Mark Attendance</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 34, color: 'var(--text-muted)' }}>
                    No students found for this filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const status = draftMap[student.id];
                  const overall = getStudentStats(
                    student.id,
                    attendance,
                    null,
                    admin.lowAttendanceThreshold
                  );

                  return (
                    <tr key={student.id}>
                      <td className="mono" style={{ fontWeight: 600 }}>
                        {student.id}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{student.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {student.year}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-secondary">{student.department}</span>
                      </td>
                      <td>
                        <span
                          className="mono"
                          style={{
                            fontWeight: 700,
                            color: overall.isLow ? 'var(--absent)' : 'var(--present)',
                          }}
                        >
                          {overall.percentage}%
                        </span>
                      </td>
                      <td>
                        <div className="table-actions-right">
                          <button
                            type="button"
                            className={`btn btn-present ${
                              status === 'present' ? 'active' : ''
                            }`}
                            onClick={() => markStudent(student.id, 'present')}
                          >
                            <Check size={15} />
                            <span>Present</span>
                          </button>
                          <button
                            type="button"
                            className={`btn btn-absent ${
                              status === 'absent' ? 'active' : ''
                            }`}
                            onClick={() => markStudent(student.id, 'absent')}
                          >
                            <X size={15} />
                            <span>Absent</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
