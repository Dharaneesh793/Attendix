import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  FileBarChart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/seedData';
import { getStudentStats } from '../utils/attendanceUtils';
import StudentModal from '../components/StudentModal';
import StudentReportModal from '../components/StudentReportModal';

export default function StudentsScreen() {
  const { students, attendance, admin, deleteStudent } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [reportStudent, setReportStudent] = useState(null);

  const enrichedStudents = useMemo(() => {
    const dates = Object.keys(attendance).sort();
    return students.map((s) => ({
      ...s,
      stats: getStudentStats(s.id, attendance, dates, admin.lowAttendanceThreshold),
    }));
  }, [students, attendance, admin.lowAttendanceThreshold]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedStudents.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesDept = deptFilter === 'ALL' || s.department === deptFilter;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'LOW' && s.stats.isLow) ||
        (statusFilter === 'GOOD' && !s.stats.isLow);
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [enrichedStudents, search, deptFilter, statusFilter]);

  const openAdd = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleDelete = (student) => {
    if (window.confirm(`Delete ${student.name} (${student.id}) and their attendance records?`)) {
      deleteStudent(student.id);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Management</h1>
          <p className="page-subtitle">
            Register students, manage department rosters, and monitor attendance compliance
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={17} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar-row">
          <div className="toolbar-group" style={{ flex: 1 }}>
            <div className="input-wrap" style={{ minWidth: 260, flex: '1 1 280px', maxWidth: 400 }}>
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="input input-with-icon"
                style={{ width: '100%' }}
                placeholder="Search by student name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by department"
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by attendance standing"
            >
              <option value="ALL">All Standing</option>
              <option value="LOW">Below 75% Alert</option>
              <option value="GOOD">75% & Above</option>
            </select>
          </div>

          <span className="badge badge-primary">
            Showing {filtered.length} of {students.length} Students
          </span>
        </div>

        <div className="table-container">
          <table style={{ tableLayout: 'fixed', minWidth: 760 }}>
            <colgroup>
              <col style={{ width: '110px' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '18%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Year</th>
                <th>Attendance %</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No students matched your search or department filters.
                  </td>
                </tr>
              ) : (
                filtered.map((student) => {
                  const initials = student.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0].toUpperCase())
                    .join('');

                  return (
                    <tr key={student.id}>
                      <td className="mono" style={{ fontWeight: 600 }}>
                        {student.id}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                          <div className="student-avatar" style={{ flexShrink: 0 }}>{initials}</div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {student.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ overflow: 'hidden' }}>
                        <span className="badge badge-secondary" style={{ whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', display: 'inline-block' }}>{student.department}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{student.year}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <span
                            className={`badge ${
                              student.stats.isLow ? 'badge-absent' : 'badge-present'
                            } mono`}
                          >
                            {student.stats.isLow && <AlertTriangle size={12} />}
                            {student.stats.percentage}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="table-actions-right">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setReportStudent(student)}
                            title="View individual report"
                          >
                            <FileBarChart size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => openEdit(student)}
                            title="Edit student"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-soft btn-sm"
                            onClick={() => handleDelete(student)}
                            title="Delete student"
                          >
                            <Trash2 size={14} />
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

      <StudentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingStudent={editingStudent}
      />

      <StudentReportModal
        student={reportStudent}
        onClose={() => setReportStudent(null)}
      />
    </div>
  );
}
