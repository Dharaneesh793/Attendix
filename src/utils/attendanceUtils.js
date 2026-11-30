import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { shiftDateISO } from '../data/seedData';

export function formatShortDate(dateISO) {
  if (!dateISO) return '';
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(dateISO) {
  if (!dateISO) return '';
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getFilteredDates(attendance, mode, anchorDate) {
  const allDates = Object.keys(attendance).sort();
  if (!anchorDate) return allDates;

  if (mode === 'daily') {
    return attendance[anchorDate] ? [anchorDate] : [];
  }

  if (mode === 'weekly') {
    const start = shiftDateISO(anchorDate, -6);
    return allDates.filter((d) => d >= start && d <= anchorDate);
  }

  if (mode === 'monthly') {
    const monthPrefix = anchorDate.slice(0, 7);
    return allDates.filter((d) => d.startsWith(monthPrefix));
  }

  return allDates;
}

export function getStudentStats(studentId, attendance, dates = null, threshold = 75) {
  const targetDates = dates ?? Object.keys(attendance).sort();
  let present = 0;
  let absent = 0;

  targetDates.forEach((d) => {
    const status = attendance[d]?.[studentId];
    if (status === 'present') present += 1;
    else if (status === 'absent') absent += 1;
  });

  const total = present + absent;
  const percentage = total > 0 ? Number(((present / total) * 100).toFixed(1)) : 0;

  return {
    present,
    absent,
    total,
    percentage,
    isLow: total > 0 && percentage < threshold,
  };
}

export function getDateSummary(dateISO, students, attendance) {
  const dayRecord = attendance[dateISO] || {};
  let present = 0;
  let absent = 0;
  let unmarked = 0;

  students.forEach((s) => {
    const st = dayRecord[s.id];
    if (st === 'present') present += 1;
    else if (st === 'absent') absent += 1;
    else unmarked += 1;
  });

  const marked = present + absent;
  const percentage = marked > 0 ? Number(((present / marked) * 100).toFixed(1)) : 0;

  return {
    totalStudents: students.length,
    present,
    absent,
    unmarked,
    marked,
    percentage,
  };
}

export function getPeriodSummary(dates, students, attendance) {
  let present = 0;
  let absent = 0;

  dates.forEach((d) => {
    const day = attendance[d] || {};
    students.forEach((s) => {
      if (day[s.id] === 'present') present += 1;
      else if (day[s.id] === 'absent') absent += 1;
    });
  });

  const totalMarked = present + absent;
  const percentage = totalMarked > 0 ? Number(((present / totalMarked) * 100).toFixed(1)) : 0;

  return { present, absent, totalMarked, percentage };
}

export function getDepartmentStats(students, attendance, dates = null) {
  const targetDates = dates ?? Object.keys(attendance).sort();
  const deptMap = new Map();

  students.forEach((s) => {
    if (!deptMap.has(s.department)) {
      deptMap.set(s.department, { department: s.department, studentCount: 0, present: 0, absent: 0 });
    }
    const entry = deptMap.get(s.department);
    entry.studentCount += 1;

    targetDates.forEach((d) => {
      const status = attendance[d]?.[s.id];
      if (status === 'present') entry.present += 1;
      else if (status === 'absent') entry.absent += 1;
    });
  });

  return Array.from(deptMap.values()).map((entry) => {
    const total = entry.present + entry.absent;
    const percentage = total > 0 ? Number(((entry.present / total) * 100).toFixed(1)) : 0;
    return { ...entry, total, percentage };
  });
}

export function getTrendSeries(dates, students, attendance) {
  return dates.map((d) => {
    const summary = getDateSummary(d, students, attendance);
    return {
      date: d,
      label: formatShortDate(d),
      present: summary.present,
      absent: summary.absent,
      percentage: summary.percentage,
    };
  });
}

export function exportReportCSV({ filename, rows }) {
  const headers = [
    'Student ID',
    'Student Name',
    'Department',
    'Year',
    'Present Days',
    'Absent Days',
    'Total Sessions',
    'Attendance %',
    'Status',
  ];

  const escapeCSV = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.name,
        r.department,
        r.year,
        r.present,
        r.absent,
        r.total,
        `${r.percentage}%`,
        r.isLow ? 'Below 75% Alert' : 'Good Standing',
      ]
        .map(escapeCSV)
        .join(',')
    ),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportReportPDF({ title, subtitle, summary, rows, filename }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

  doc.setFillColor(16, 23, 41);
  doc.rect(0, 0, 595.28, 92, 'F');

  doc.setTextColor(238, 243, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('ATTENDIX — SMART CAMPUS', 40, 36);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(57, 198, 232);
  doc.text(title, 40, 58);

  doc.setFontSize(9.5);
  doc.setTextColor(180, 194, 220);
  doc.text(subtitle, 40, 76);

  doc.setTextColor(20, 30, 50);
  doc.setFontSize(10);
  doc.text(
    `Overall Attendance: ${summary.percentage}%   |   Present Marks: ${summary.present}   |   Absent Marks: ${summary.absent}`,
    40,
    118
  );

  autoTable(doc, {
    startY: 134,
    head: [['ID', 'Name', 'Department', 'Present', 'Absent', 'Rate', 'Status']],
    body: rows.map((r) => [
      r.id,
      r.name,
      r.department,
      String(r.present),
      String(r.absent),
      `${r.percentage}%`,
      r.isLow ? 'ALERT (<75%)' : 'Normal',
    ]),
    styles: {
      fontSize: 9,
      cellPadding: 6,
    },
    headStyles: {
      fillColor: [102, 117, 245],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 6) {
        const val = String(data.cell.raw || '');
        if (val.includes('ALERT')) {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = 'bold';
        } else {
          data.cell.styles.textColor = [16, 150, 95];
        }
      }
    },
  });

  doc.save(filename);
}
