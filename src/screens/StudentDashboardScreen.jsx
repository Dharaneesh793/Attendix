import React from 'react';
import {
  CheckCircle2,
  XCircle,
  CalendarDays,
  Percent,
  AlertTriangle,
  Download,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  exportReportCSV,
  exportReportPDF,
  formatFullDate,
  getStudentStats,
} from '../utils/attendanceUtils';
import { AttendanceRingGauge } from '../components/Charts';

export default function StudentDashboardScreen() {
  const { currentStudent, attendance, admin, notify } = useApp();

  if (!currentStudent) return null;

  const dates = Object.keys(attendance).sort((a, b) => (a < b ? 1 : -1));
  const stats = getStudentStats(
    currentStudent.id,
    attendance,
    dates,
    admin.lowAttendanceThreshold
  );

  const handleExportCSV = () => {
    exportReportCSV({
      filename: `attendix-${currentStudent.id.toLowerCase()}-attendance.csv`,
      rows: [{ ...currentStudent, ...stats }],
    });
    notify('Your attendance CSV report was downloaded', 'success');
  };

  const handleExportPDF = () => {
    exportReportPDF({
      title: `Student Attendance Report — ${currentStudent.name} (${currentStudent.id})`,
      subtitle: `${currentStudent.department} · ${currentStudent.year} · Generated ${new Date().toLocaleDateString()}`,
      summary: {
        percentage: stats.percentage,
        present: stats.present,
        absent: stats.absent,
      },
      rows: [{ ...currentStudent, ...stats }],
      filename: `attendix-${currentStudent.id.toLowerCase()}-attendance.pdf`,
    });
    notify('Your attendance PDF report was downloaded', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Attendance</h1>
          <p className="page-subtitle">
            {currentStudent.name} · <span className="mono">{currentStudent.id}</span> ·{' '}
            {currentStudent.department} ({currentStudent.year})
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={handleExportCSV}>
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleExportPDF}>
            <FileText size={16} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {stats.isLow && (
        <div className="alert-banner">
          <div className="alert-banner-left">
            <AlertTriangle size={22} color="var(--absent)" />
            <div>
              <div className="alert-banner-title">
                Below {admin.lowAttendanceThreshold}% Attendance Alert
              </div>
              <div className="alert-banner-desc">
                Your attendance rate is currently {stats.percentage}%. Please attend upcoming
                sessions to stay above the {admin.lowAttendanceThreshold}% campus requirement.
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Attendance Rate</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--secondary-soft)', color: 'var(--secondary)' }}
            >
              <Percent size={19} />
            </div>
          </div>
          <div
            className="kpi-value"
            style={{ color: stats.isLow ? 'var(--absent)' : 'var(--present)' }}
          >
            {stats.percentage}%
          </div>
          <div className="kpi-foot">
            <span className={`badge ${stats.isLow ? 'badge-absent' : 'badge-present'}`}>
              {stats.isLow ? 'Below Target' : 'Good Standing'}
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Present Days</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--present-soft)', color: 'var(--present)' }}
            >
              <CheckCircle2 size={19} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--present)' }}>
            {stats.present}
          </div>
          <div className="kpi-foot">Sessions attended</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Absent Days</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--absent-soft)', color: 'var(--absent)' }}
            >
              <XCircle size={19} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--absent)' }}>
            {stats.absent}
          </div>
          <div className="kpi-foot">Sessions missed</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Sessions</span>
            <div
              className="kpi-icon"
              style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <CalendarDays size={19} />
            </div>
          </div>
          <div className="kpi-value">{stats.total}</div>
          <div className="kpi-foot">Recorded campus days</div>
        </div>
      </div>

      <div className="dashboard-charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Session-by-Session Attendance Log</h2>
              <p className="card-subtitle">Complete history across all recorded dates</p>
            </div>
          </div>

          <div className="table-container" style={{ maxHeight: 380, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Campus Day Status</th>
                </tr>
              </thead>
              <tbody>
                {dates.length === 0 ? (
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                      No attendance sessions have been recorded yet.
                    </td>
                  </tr>
                ) : (
                  dates.map((d) => {
                    const status = attendance[d]?.[currentStudent.id];
                    return (
                      <tr key={d}>
                        <td>{formatFullDate(d)}</td>
                        <td>
                          {status === 'present' && <span className="badge badge-present">Present</span>}
                          {status === 'absent' && <span className="badge badge-absent">Absent</span>}
                          {!status && <span className="badge badge-secondary">Unmarked</span>}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Attendance Standing</h2>
              <p className="card-subtitle">
                Required campus minimum: {admin.lowAttendanceThreshold}%
              </p>
            </div>
          </div>

          <AttendanceRingGauge
            percentage={stats.percentage}
            present={stats.present}
            absent={stats.absent}
          />
        </div>
      </div>
    </div>
  );
}
