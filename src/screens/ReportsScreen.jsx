import React, { useMemo, useState } from 'react';
import {
  FileText,
  Download,
  AlertTriangle,
  Search,
  Eye,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, getTodayISO } from '../data/seedData';
import {
  exportReportCSV,
  exportReportPDF,
  getDepartmentStats,
  getFilteredDates,
  getPeriodSummary,
  getStudentStats,
  getTrendSeries,
} from '../utils/attendanceUtils';
import {
  AttendanceRingGauge,
  AttendanceTrendChart,
  DepartmentBreakdownChart,
} from '../components/Charts';
import StudentReportModal from '../components/StudentReportModal';

const REPORT_MODES = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export default function ReportsScreen() {
  const { students, attendance, admin, logActivity, notify } = useApp();
  const [mode, setMode] = useState('weekly');
  const [anchorDate, setAnchorDate] = useState(getTodayISO());
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const filteredDates = useMemo(
    () => getFilteredDates(attendance, mode, anchorDate),
    [attendance, mode, anchorDate]
  );

  const deptStudents = useMemo(
    () =>
      deptFilter === 'ALL'
        ? students
        : students.filter((s) => s.department === deptFilter),
    [students, deptFilter]
  );

  const summary = useMemo(
    () => getPeriodSummary(filteredDates, deptStudents, attendance),
    [filteredDates, deptStudents, attendance]
  );

  const trendSeries = useMemo(
    () => getTrendSeries(filteredDates, deptStudents, attendance),
    [filteredDates, deptStudents, attendance]
  );

  const deptBreakdown = useMemo(
    () => getDepartmentStats(deptStudents, attendance, filteredDates),
    [deptStudents, attendance, filteredDates]
  );

  const studentRows = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return deptStudents
      .map((s) => ({
        ...s,
        ...getStudentStats(s.id, attendance, filteredDates, admin.lowAttendanceThreshold),
      }))
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q)
      )
      .sort((a, b) => a.percentage - b.percentage);
  }, [deptStudents, attendance, filteredDates, admin.lowAttendanceThreshold, studentQuery]);

  const lowAttendanceRows = useMemo(
    () => studentRows.filter((r) => r.isLow),
    [studentRows]
  );

  const periodLabel =
    mode === 'daily'
      ? `Daily Report (${anchorDate})`
      : mode === 'weekly'
      ? `Weekly Report (Ending ${anchorDate})`
      : `Monthly Report (${anchorDate.slice(0, 7)})`;

  const handleExportCSV = () => {
    exportReportCSV({
      filename: `attendix-${mode}-report-${anchorDate}.csv`,
      rows: studentRows,
    });
    logActivity('report', `Exported ${mode} CSV report`, `${studentRows.length} student records`);
    notify(`Exported ${mode} CSV report`, 'success');
  };

  const handleExportPDF = () => {
    exportReportPDF({
      title: periodLabel,
      subtitle: `Department: ${deptFilter === 'ALL' ? 'All Departments' : deptFilter} · Sessions: ${filteredDates.length}`,
      summary,
      rows: studentRows,
      filename: `attendix-${mode}-report-${anchorDate}.pdf`,
    });
    logActivity('report', `Exported ${mode} PDF report`, `${studentRows.length} student records`);
    notify(`Exported ${mode} PDF report`, 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance Reports</h1>
          <p className="page-subtitle">
            Daily, weekly, and monthly analytics with automated 75% alerts and PDF/CSV export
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

      {/* Date Filter Bar (Top-Left) */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="toolbar-row" style={{ marginBottom: 0 }}>
          <div className="toolbar-group">
            <div className="segmented" role="tablist" aria-label="Report period">
              {REPORT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`segmented-btn ${mode === m.id ? 'active' : ''}`}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="input-wrap">
              <Calendar size={15} className="input-icon" />
              <input
                type={mode === 'monthly' ? 'month' : 'date'}
                className="input input-with-icon"
                aria-label="Date Filter"
                value={mode === 'monthly' ? anchorDate.slice(0, 7) : anchorDate}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  setAnchorDate(mode === 'monthly' ? `${val}-01` : val);
                }}
              />
            </div>

            <select
              className="select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <span className="badge badge-primary">
            {filteredDates.length} Session{filteredDates.length === 1 ? '' : 's'} Analyzed
          </span>
        </div>
      </div>

      {lowAttendanceRows.length > 0 && (
        <div className="alert-banner">
          <div className="alert-banner-left">
            <AlertTriangle size={20} color="var(--absent)" />
            <div>
              <div className="alert-banner-title">
                {lowAttendanceRows.length} Student{lowAttendanceRows.length === 1 ? '' : 's'} Below{' '}
                {admin.lowAttendanceThreshold}% Threshold
              </div>
              <div className="alert-banner-desc">
                {lowAttendanceRows.map((r) => `${r.name} (${r.percentage}%)`).join(' · ')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts + Percentage */}
      <div className="dashboard-charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">{periodLabel} — Trend</h2>
              <p className="card-subtitle">Session-by-session attendance rate</p>
            </div>
          </div>
          <AttendanceTrendChart data={trendSeries} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Overall Attendance Rate</h2>
              <p className="card-subtitle">Aggregate percentage for active filter</p>
            </div>
          </div>
          <AttendanceRingGauge
            percentage={summary.percentage}
            present={summary.present}
            absent={summary.absent}
          />
          <div style={{ marginTop: 22 }}>
            <h3 style={{ fontSize: 13.5, fontWeight: 600, margin: '0 0 12px' }}>
              Department Breakdown
            </h3>
            <DepartmentBreakdownChart departments={deptBreakdown} />
          </div>
        </div>
      </div>

      {/* Individual Student Reports Table */}
      <div className="card">
        <div className="toolbar-row">
          <div>
            <h2 className="card-title">Individual Student Reports</h2>
            <p className="card-subtitle">
              Automatic percentage calculation and individual CSV/PDF report drilldown
            </p>
          </div>

          <div className="input-wrap" style={{ minWidth: 250 }}>
            <Search size={15} className="input-icon" />
            <input
              type="text"
              className="input input-with-icon"
              placeholder="Search student name or ID..."
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table style={{ tableLayout: 'fixed', minWidth: 800 }}>
            <colgroup>
              <col style={{ width: '100px' }} />
              <col style={{ width: '22%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '12%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Attendance %</th>
                <th>Alert Status</th>
                <th style={{ textAlign: 'right' }}>Report</th>
              </tr>
            </thead>
            <tbody>
              {studentRows.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No student records match the current filter.
                  </td>
                </tr>
              ) : (
                studentRows.map((row) => (
                  <tr key={row.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {row.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{row.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.year}</div>
                    </td>
                    <td>
                      <span className="badge badge-secondary">{row.department}</span>
                    </td>
                    <td className="mono" style={{ color: 'var(--present)', fontWeight: 600 }}>
                      {row.present}
                    </td>
                    <td className="mono" style={{ color: 'var(--absent)', fontWeight: 600 }}>
                      {row.absent}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 130 }}>
                        <div className="progress-track" style={{ flex: 1 }}>
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min(100, row.percentage)}%`,
                              background: row.isLow ? 'var(--absent)' : 'var(--present)',
                            }}
                          />
                        </div>
                        <span className="mono" style={{ fontWeight: 700, fontSize: 12.5 }}>
                          {row.percentage}%
                        </span>
                      </div>
                    </td>
                    <td>
                      {row.total === 0 ? (
                        <span className="badge badge-secondary">No Sessions</span>
                      ) : row.isLow ? (
                        <span className="badge badge-absent">
                          <AlertTriangle size={12} />
                          Below 75%
                        </span>
                      ) : (
                        <span className="badge badge-present">Good Standing</span>
                      )}
                    </td>
                    <td>
                      <div className="table-actions-right">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelectedStudent(row)}
                        >
                          <Eye size={14} />
                          <span>View Report</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StudentReportModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}
