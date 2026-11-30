import React from 'react';
import { X, AlertTriangle, Download, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  exportReportCSV,
  exportReportPDF,
  formatFullDate,
  getStudentStats,
} from '../utils/attendanceUtils';

export default function StudentReportModal({ student, onClose }) {
  const { attendance, admin, notify } = useApp();

  if (!student) return null;

  const dates = Object.keys(attendance).sort((a, b) => (a < b ? 1 : -1));
  const stats = getStudentStats(
    student.id,
    attendance,
    dates,
    admin.lowAttendanceThreshold
  );

  const handleExportCSV = () => {
    exportReportCSV({
      filename: `attendix-${student.id.toLowerCase()}-report.csv`,
      rows: [{ ...student, ...stats }],
    });
    notify(`Exported CSV report for ${student.name}`, 'success');
  };

  const handleExportPDF = () => {
    exportReportPDF({
      title: `Individual Student Report — ${student.name} (${student.id})`,
      subtitle: `${student.department} · ${student.year} · Generated ${new Date().toLocaleDateString()}`,
      summary: {
        percentage: stats.percentage,
        present: stats.present,
        absent: stats.absent,
      },
      rows: [{ ...student, ...stats }],
      filename: `attendix-${student.id.toLowerCase()}-report.pdf`,
    });
    notify(`Exported PDF report for ${student.name}`, 'success');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-lg" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
        <div className="modal-header">
          <div>
            <h2 className="card-title" id="report-modal-title">{student.name} — Individual Report</h2>
            <p className="card-subtitle">
              <span className="mono">{student.id}</span> · {student.department} · {student.year}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {stats.isLow && (
          <div className="alert-banner" style={{ marginBottom: 16 }}>
            <div className="alert-banner-left">
              <AlertTriangle size={20} color="var(--absent)" />
              <div>
                <div className="alert-banner-title">Below 75% Attendance Alert</div>
                <div className="alert-banner-desc">
                  Current attendance rate is {stats.percentage}%, which is below the required{' '}
                  {admin.lowAttendanceThreshold}% minimum.
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div className="card" style={{ padding: 14 }}>
            <div className="kpi-label">Attendance %</div>
            <div
              className="kpi-value"
              style={{
                fontSize: 22,
                marginTop: 4,
                color: stats.isLow ? 'var(--absent)' : 'var(--present)',
              }}
            >
              {stats.percentage}%
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="kpi-label">Present Days</div>
            <div className="kpi-value" style={{ fontSize: 22, marginTop: 4, color: 'var(--present)' }}>
              {stats.present}
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="kpi-label">Absent Days</div>
            <div className="kpi-value" style={{ fontSize: 22, marginTop: 4, color: 'var(--absent)' }}>
              {stats.absent}
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="kpi-label">Total Sessions</div>
            <div className="kpi-value" style={{ fontSize: 22, marginTop: 4 }}>
              {stats.total}
            </div>
          </div>
        </div>

        <div className="table-container" style={{ maxHeight: 280, overflowY: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Day Status</th>
              </tr>
            </thead>
            <tbody>
              {dates.length === 0 ? (
                <tr>
                  <td colSpan={2} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No attendance sessions recorded yet.
                  </td>
                </tr>
              ) : (
                dates.map((d) => {
                  const status = attendance[d]?.[student.id];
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

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={handleExportCSV}>
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExportPDF}>
            <FileText size={15} />
            <span>Export PDF</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
