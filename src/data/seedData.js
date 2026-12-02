export const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Comm',
  'Mechanical Eng',
  'Business Admin',
  'Biotechnology',
];

export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateISO(baseISO, deltaDays) {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export const INITIAL_STUDENTS = [
  {
    id: 'STU-1001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@attendix.edu',
    password: 'student123',
    department: 'Computer Science',
    year: '3rd Year',
    phone: '+91 98401 11201',
  },
  {
    id: 'STU-1002',
    name: 'Priya Nair',
    email: 'priya.nair@attendix.edu',
    password: 'student123',
    department: 'Computer Science',
    year: '3rd Year',
    phone: '+91 98401 11202',
  },
  {
    id: 'STU-1003',
    name: 'Rohan Verma',
    email: 'rohan.verma@attendix.edu',
    password: 'student123',
    department: 'Computer Science',
    year: '2nd Year',
    phone: '+91 98401 11203',
  },
  {
    id: 'STU-1004',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@attendix.edu',
    password: 'student123',
    department: 'Electronics & Comm',
    year: '4th Year',
    phone: '+91 98401 11204',
  },
  {
    id: 'STU-1005',
    name: 'Karthik Reddy',
    email: 'karthik.reddy@attendix.edu',
    password: 'student123',
    department: 'Electronics & Comm',
    year: '2nd Year',
    phone: '+91 98401 11205',
  },
  {
    id: 'STU-1006',
    name: 'Meera Krishnan',
    email: 'meera.krishnan@attendix.edu',
    password: 'student123',
    department: 'Electronics & Comm',
    year: '3rd Year',
    phone: '+91 98401 11206',
  },
  {
    id: 'STU-1007',
    name: 'Vikram Patel',
    email: 'vikram.patel@attendix.edu',
    password: 'student123',
    department: 'Mechanical Eng',
    year: '4th Year',
    phone: '+91 98401 11207',
  },
  {
    id: 'STU-1008',
    name: 'Sneha Gupta',
    email: 'sneha.gupta@attendix.edu',
    password: 'student123',
    department: 'Mechanical Eng',
    year: '1st Year',
    phone: '+91 98401 11208',
  },
  {
    id: 'STU-1009',
    name: 'Arjun Menon',
    email: 'arjun.menon@attendix.edu',
    password: 'student123',
    department: 'Mechanical Eng',
    year: '3rd Year',
    phone: '+91 98401 11209',
  },
  {
    id: 'STU-1010',
    name: 'Divya Joshi',
    email: 'divya.joshi@attendix.edu',
    password: 'student123',
    department: 'Business Admin',
    year: '2nd Year',
    phone: '+91 98401 11210',
  },
  {
    id: 'STU-1011',
    name: 'Siddharth Rao',
    email: 'siddharth.rao@attendix.edu',
    password: 'student123',
    department: 'Business Admin',
    year: '3rd Year',
    phone: '+91 98401 11211',
  },
  {
    id: 'STU-1012',
    name: 'Neha Kulkarni',
    email: 'neha.kulkarni@attendix.edu',
    password: 'student123',
    department: 'Biotechnology',
    year: '2nd Year',
    phone: '+91 98401 11212',
  },
  {
    id: 'STU-1013',
    name: 'Devansh Kapoor',
    email: 'devansh.kapoor@attendix.edu',
    password: 'student123',
    department: 'Biotechnology',
    year: '4th Year',
    phone: '+91 98401 11213',
  },
  {
    id: 'STU-1014',
    name: 'Ishita Banerjee',
    email: 'ishita.banerjee@attendix.edu',
    password: 'student123',
    department: 'Computer Science',
    year: '1st Year',
    phone: '+91 98401 11214',
  },
];

// Deterministic seed attendance for last 14 days (including today).
// Deliberately keeps STU-1005, STU-1009, and STU-1013 below 75% to showcase alerts.
export function buildInitialAttendance(students = INITIAL_STUDENTS) {
  const today = getTodayISO();
  const records = {};
  const lowAttendanceIds = new Set(['STU-1005', 'STU-1009', 'STU-1013']);

  for (let offset = 13; offset >= 0; offset--) {
    const dateISO = shiftDateISO(today, -offset);
    const dayMap = {};

    students.forEach((student, idx) => {
      if (lowAttendanceIds.has(student.id)) {
        // ~57% - 64% attendance for alert demo
        dayMap[student.id] = (offset + idx) % 5 < 3 ? 'present' : 'absent';
      } else {
        // ~85% - 95% attendance
        const hash = (offset * 7 + idx * 13) % 11;
        dayMap[student.id] = hash === 0 ? 'absent' : 'present';
      }
    });

    records[dateISO] = dayMap;
  }

  return records;
}

export const INITIAL_ADMIN = {
  name: 'Dr. Elena Vance',
  email: 'staff@attendix.edu',
  password: 'staff123',
  role: 'Staff / Administrator',
  campus: 'Smart Campus — Main Block',
  lowAttendanceThreshold: 75,
};

export function buildInitialActivities() {
  const today = getTodayISO();
  return [
    {
      id: 'act-1',
      type: 'attendance',
      title: `Daily attendance saved for ${today}`,
      detail: '11 Present · 3 Absent recorded across 5 departments',
      timestamp: 'Today, 09:15 AM',
    },
    {
      id: 'act-2',
      type: 'alert',
      title: 'Low attendance threshold alert triggered',
      detail: '3 students are currently below the 75% campus minimum',
      timestamp: 'Today, 09:16 AM',
    },
    {
      id: 'act-3',
      type: 'student',
      title: 'Student record verified',
      detail: 'Ishita Banerjee (STU-1014) enrolled in Computer Science',
      timestamp: 'Yesterday, 04:30 PM',
    },
    {
      id: 'act-4',
      type: 'report',
      title: 'Weekly attendance summary compiled',
      detail: 'Campus average maintained at 84.7% for the active week',
      timestamp: '2 days ago',
    },
  ];
}
