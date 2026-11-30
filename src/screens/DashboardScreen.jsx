import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Percent,
  Plus,
  AlertTriangle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../data/seedData';
import {
  formatShortDate,
  getDateSummary,
  getDepartmentStats,
  getStudentStats,
  getTrendSeries,
} from '../utils/attendanceUtils';
import {
  AttendanceTrendChart,
  DepartmentBreakdownChart,
} from '../components/Charts';
import StudentModal from '../components/StudentModal';

export default function DashboardScreen() {
  const { students, attendance, activities, admin, setActiveScreen } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const allDates = Object.keys(attendance).sort();
  const todayISO = getTodayISO();
  const latestDate = attendance[todayISO]
    ? todayISO
    : allDates[allDates.length - 1] || todayISO;

  const todaySummary = getDateSummary(latestDate, students, attendance);
  const recentDates = allDates.slice(-10);
  const trendData = getTrendSeries(recentDates, students, attendance);
  const deptStats = getDepartmentStats(students, attendance, allDates);

  const lowAttendanceStudents = students
    .map((s) => ({
      ...s,
      ...getStudentStats(s.id, attendance, allDates, admin.lowAttendanceThreshold),
    }))
    .filter((s) => s.isLow)
    .sort((a, b) => a.percentage - b.percentage);

  const recentRecords = students.slice(0, 6).map((s) => {
    const status = attendance[latestDate]?.[s.id] || 'unmarked';
    const overall = getStudentStats(s.id, attendance, allDates, admin.lowAttendanceThreshold);
    return { ...s, todayStatus: status, overall };
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Dashboard</h1>
          <p className="page-subtitle">
            Real-time attendance overview for {admin.campus} · Snapshot for {latestDate}
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={17} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {lowAttendanceStudents.length > 0 && (
        <div className="alert-banner">
          <div className="alert-banner-left">
            <AlertTriangle size={22} color="var(--absent)" />
            <div>
              <div className="alert-banner-title">
                Low Attendance Alert ({lowAttendanceStudents.length} Students Below{' '}
                {admin.lowAttendanceThreshold}%)
              </div>
              <div className="alert-banner-desc">
                {lowAttendanceStudents
                  .slice(0, 3)
                  .map((s) => `${s.name} (${s.percentage}%)`)
                  .join(', ')}
                {lowAttendanceStudents.length > 3
                  ? ` and ${lowAttendanceStudents.length - 3} more`
                  : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => setActiveScreen('reports')}
          >
            <span>Inspect in Reports</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Students</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Users size={19} />
            </div>
          </div>
          <div className="kpi-value">{todaySummary.totalStudents}</div>
          <div className="kpi-foot">Active across {deptStats.length} departments</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Present Students</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--present-soft)', color: 'var(--present)' }}
            >
              <UserCheck size={19} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--present)' }}>
            {todaySummary.present}
          </div>
          <div className="kpi-foot">Marked present on {formatShortDate(latestDate)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Absent Students</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--absent-soft)', color: 'var(--absent)' }}
            >
              <UserX size={19} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--absent)' }}>
            {todaySummary.absent}
          </div>
          <div className="kpi-foot">
            {todaySummary.unmarked > 0
              ? `${todaySummary.unmarked} unmarked`
              : 'All students marked'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Attendance Percentage</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--secondary-soft)', color: 'var(--secondary)' }}
            >
              <Percent size={19} />
            </div>
          </div>
          <div className="kpi-value">{todaySummary.percentage}%</div>
          <div className="kpi-foot">
            <span
              className={`badge ${
                todaySummary.percentage < admin.lowAttendanceThreshold
                  ? 'badge-absent'
                  : 'badge-present'
              }`}
            >
              {todaySummary.percentage < admin.lowAttendanceThreshold
                ? 'Below 75% Target'
                : 'Healthy Target'}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Attendance Trend</h2>
              <p className="card-subtitle">
                Daily attendance rate (%) vs 75% campus minimum threshold
              </p>
            </div>
            <span className="badge badge-secondary">Last {trendData.length} Sessions</span>
          </div>
          <AttendanceTrendChart data={trendData} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department Attendance</h2>
              <p className="card-subtitle">Cumulative rate by academic department</p>
            </div>
          </div>
          <DepartmentBreakdownChart departments={deptStats} />
        </div>
      </div>

      <div className="dashboard-bottom-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Attendance</h2>
              <p className="card-subtitle">Latest roll call status ({latestDate})</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveScreen('attendance')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Today</th>
                  <th>Overall %</th>
                </tr>
              </thead>
              <tbody>
                {recentRecords.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.name}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                        {item.id}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{item.department}</td>
                    <td>
                      {item.todayStatus === 'present' && (
                        <span className="badge badge-present">Present</span>
                      )}
                      {item.todayStatus === 'absent' && (
                        <span className="badge badge-absent">Absent</span>
                      )}
                      {item.todayStatus === 'unmarked' && (
                        <span className="badge badge-secondary">Unmarked</span>
                      )}
                    </td>
                    <td>
                      <span
                        className="mono"
                        style={{
                          fontWeight: 700,
                          color: item.overall.isLow ? 'var(--absent)' : 'var(--present)',
                        }}
                      >
                        {item.overall.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Activity</h2>
              <p className="card-subtitle">System events & audit stream</p>
            </div>
            <Clock size={16} color="var(--text-dim)" />
          </div>

          <div className="activity-list">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="activity-item">
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{act.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {act.detail}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 11.5,
                    color: 'var(--text-dim)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <StudentModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
