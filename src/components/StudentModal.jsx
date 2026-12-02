import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENTS, YEARS } from '../data/seedData';
import { useApp } from '../context/AppContext';

export default function StudentModal({ isOpen, onClose, editingStudent = null }) {
  const { students, addStudent, updateStudent } = useApp();

  const buildNextId = () => {
    const nums = students
      .map((s) => parseInt(s.id.replace(/\D/g, ''), 10))
      .filter((n) => !Number.isNaN(n));
    const maxNum = nums.length ? Math.max(...nums) : 1000;
    return `STU-${maxNum + 1}`;
  };

  const [form, setForm] = useState({
    id: '',
    name: '',
    email: '',
    password: 'student123',
    department: DEPARTMENTS[0],
    year: YEARS[0],
    phone: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingStudent) {
      setForm({
        id: editingStudent.id,
        name: editingStudent.name,
        email: editingStudent.email,
        password: editingStudent.password || 'student123',
        department: editingStudent.department,
        year: editingStudent.year || YEARS[0],
        phone: editingStudent.phone || '',
      });
    } else {
      setForm({
        id: buildNextId(),
        name: '',
        email: '',
        password: 'student123',
        department: DEPARTMENTS[0],
        year: YEARS[0],
        phone: '',
      });
    }
  }, [isOpen, editingStudent]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.email.trim()) {
      setError('Student ID, Full Name, and Email are required.');
      return;
    }

    const res = editingStudent
      ? updateStudent(editingStudent.id, form)
      : addStudent(form);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="student-modal-title">
        <div className="modal-header">
          <div>
            <h2 className="card-title" id="student-modal-title">
              {editingStudent ? 'Edit Student Details' : 'Register New Student'}
            </h2>
            <p className="card-subtitle">
              {editingStudent
                ? `Updating profile for ${editingStudent.name}`
                : 'Add a student to the Smart Campus roster'}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Student ID</label>
              <input
                className="input mono"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="STU-1015"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Riya Sharma"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@attendix.edu"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                className="select"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <select
                className="select"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98401 00000"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Student Portal Password</label>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="student123"
              />
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingStudent ? 'Save Changes' : 'Register Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
