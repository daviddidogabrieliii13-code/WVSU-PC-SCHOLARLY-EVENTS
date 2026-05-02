/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EventStatus = 'Registration Open' | 'Planning' | 'In Progress' | 'Completed' | 'Cancelled';
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Pending';
export type Department = 
  | 'BS Information Technology'
  | 'BS Information Systems'
  | 'BS Hospitality Management'
  | 'BS Industrial Technology — Drafting Technology'
  | 'BS Industrial Technology — Automotive Technology'
  | 'BS Industrial Technology — Electrical Technology'
  | 'BS Industrial Technology — Electronics Technology'
  | 'BS Industrial Technology — Welding Technology'
  | 'Bachelor of Elementary Education'
  | 'Bachelor of Secondary Education'
  | 'All Programs'
  | 'Office of Student Affairs'
  | 'Other';

export interface Event {
  id: string;
  name: string;
  department: Department;
  date: string;
  time: string;
  location: string;
  description: string;
  maxSlots: number;
  status: EventStatus;
}

export interface Registration {
  id: string; // Confirmation Code #REG-XXXX
  eventId: string;
  name: string;
  studentId: string;
  email: string;
  department: Department;
  yearLevel: string;
  attendanceStatus: AttendanceStatus;
  checkInTime: string | null;
  registrationDate: string;
  qrUsed: boolean;
  token: string; // Random 8-char hex
}

export const SEED_EVENTS: Event[] = [
  {
    id: 'evt-1',
    name: 'WVSU Annual Research Symposium',
    department: 'BS Information Technology',
    date: '2025-11-15',
    time: '09:00 AM',
    location: 'University Auditorium',
    description: 'A prestigious gathering of academic researchers.',
    maxSlots: 300,
    status: 'Registration Open'
  },
  {
    id: 'evt-2',
    name: 'Freshman Orientation Program',
    department: 'All Programs',
    date: '2025-11-20',
    time: '08:00 AM',
    location: 'Campus Quadrangle',
    description: 'Welcome and orientation for incoming freshmen.',
    maxSlots: 600,
    status: 'Planning'
  },
  {
    id: 'evt-3',
    name: 'Inter-Campus Debate Championship',
    department: 'Bachelor of Secondary Education',
    date: '2025-11-25',
    time: '01:00 PM',
    location: 'Gymnasium',
    description: 'The annual tournament of intellectual discourse.',
    maxSlots: 200,
    status: 'Registration Open'
  },
  {
    id: 'evt-4',
    name: 'Technology & Innovation Expo',
    department: 'BS Information Systems',
    date: '2025-12-01',
    time: '08:00 AM',
    location: 'IT Building Lobby',
    description: 'Showcasing the latest in student-led technological projects.',
    maxSlots: 150,
    status: 'Registration Open'
  },
  {
    id: 'evt-5',
    name: 'Cultural Night & Arts Festival',
    department: 'All Programs',
    date: '2025-12-05',
    time: '05:00 PM',
    location: 'Open Grounds',
    description: 'A celebration of Filipino heritage through arts.',
    maxSlots: 500,
    status: 'Planning'
  },
  {
    id: 'evt-6',
    name: 'Leadership & Governance Summit',
    department: 'BS Hospitality Management',
    date: '2025-11-10',
    time: '09:00 AM',
    location: 'Board Room',
    description: 'Future leaders discussing public policy.',
    maxSlots: 80,
    status: 'Completed'
  },
  {
    id: 'evt-7',
    name: 'Environmental Awareness Seminar',
    department: 'BS Industrial Technology — Drafting Technology',
    date: '2025-11-08',
    time: '08:00 AM',
    location: 'Lecture Hall A',
    description: 'Sustainability and ecological responsibility.',
    maxSlots: 120,
    status: 'Completed'
  }
];

export const SEED_REGISTRATIONS: Registration[] = [
  {
    id: 'REG-1001',
    eventId: 'evt-1',
    name: 'Maria Santos',
    studentId: 'WVSU-2024-0012',
    email: 'msantos@wvsu.edu.ph',
    department: 'BS Information Technology',
    yearLevel: '2nd Year',
    attendanceStatus: 'Present',
    checkInTime: '09:12 AM',
    registrationDate: '2024-11-10T10:00:00Z',
    qrUsed: true,
    token: 'token101'
  },
  {
    id: 'REG-1002',
    eventId: 'evt-1',
    name: 'Juan dela Cruz',
    studentId: 'WVSU-2024-0045',
    email: 'jdelacruz@wvsu.edu.ph',
    department: 'BS Information Systems',
    yearLevel: '3rd Year',
    attendanceStatus: 'Absent',
    checkInTime: null,
    registrationDate: '2024-11-11T11:00:00Z',
    qrUsed: false,
    token: 'token102'
  },
  {
    id: 'REG-1003',
    eventId: 'evt-3',
    name: 'Ana Reyes',
    studentId: 'WVSU-2024-0078',
    email: 'areyes@wvsu.edu.ph',
    department: 'Bachelor of Secondary Education',
    yearLevel: '1st Year',
    attendanceStatus: 'Present',
    checkInTime: '01:05 PM',
    registrationDate: '2024-11-12T12:00:00Z',
    qrUsed: true,
    token: 'token103'
  },
  {
    id: 'REG-1004',
    eventId: 'evt-3',
    name: 'Carlo Mendoza',
    studentId: 'WVSU-2024-0091',
    email: 'cmendoza@wvsu.edu.ph',
    department: 'BS Industrial Technology — Electrical Technology',
    yearLevel: '4th Year',
    attendanceStatus: 'Late',
    checkInTime: '01:30 PM',
    registrationDate: '2024-11-13T13:00:00Z',
    qrUsed: true,
    token: 'token104'
  },
  {
    id: 'REG-1005',
    eventId: 'evt-4',
    name: 'Lovely Bautista',
    studentId: 'WVSU-2024-0103',
    email: 'lbautista@wvsu.edu.ph',
    department: 'BS Hospitality Management',
    yearLevel: '2nd Year',
    attendanceStatus: 'Present',
    checkInTime: '08:15 AM',
    registrationDate: '2024-11-14T14:00:00Z',
    qrUsed: true,
    token: 'token105'
  },
  {
    id: 'REG-1006',
    eventId: 'evt-4',
    name: 'Mark Villanueva',
    studentId: 'WVSU-2024-0117',
    email: 'mvillanueva@wvsu.edu.ph',
    department: 'BS Information Technology',
    yearLevel: '3rd Year',
    attendanceStatus: 'Pending',
    checkInTime: null,
    registrationDate: '2024-11-15T15:00:00Z',
    qrUsed: false,
    token: 'token106'
  },
  {
    id: 'REG-1007',
    eventId: 'evt-6',
    name: 'Rose Fernandez',
    studentId: 'WVSU-2024-0134',
    email: 'rfernandez@wvsu.edu.ph',
    department: 'Bachelor of Elementary Education',
    yearLevel: '1st Year',
    attendanceStatus: 'Present',
    checkInTime: '09:05 AM',
    registrationDate: '2024-11-16T16:00:00Z',
    qrUsed: true,
    token: 'token107'
  },
  {
    id: 'REG-1008',
    eventId: 'evt-6',
    name: 'James Castillo',
    studentId: 'WVSU-2024-0156',
    email: 'jcastillo@wvsu.edu.ph',
    department: 'BS Industrial Technology — Automotive Technology',
    yearLevel: '4th Year',
    attendanceStatus: 'Absent',
    checkInTime: null,
    registrationDate: '2024-11-17T17:00:00Z',
    qrUsed: false,
    token: 'token108'
  },
  {
    id: 'REG-1009',
    eventId: 'evt-7',
    name: 'Nicole Ramos',
    studentId: 'WVSU-2024-0178',
    email: 'nramos@wvsu.edu.ph',
    department: 'BS Information Systems',
    yearLevel: '3rd Year',
    attendanceStatus: 'Present',
    checkInTime: '08:10 AM',
    registrationDate: '2024-11-18T18:00:00Z',
    qrUsed: true,
    token: 'token109'
  },
  {
    id: 'REG-1010',
    eventId: 'evt-7',
    name: 'Paolo Aquino',
    studentId: 'WVSU-2024-0192',
    email: 'paquino@wvsu.edu.ph',
    department: 'BS Industrial Technology — Drafting Technology',
    yearLevel: '2nd Year',
    attendanceStatus: 'Late',
    checkInTime: '08:45 AM',
    registrationDate: '2024-11-19T19:00:00Z',
    qrUsed: true,
    token: 'token110'
  },
  {
    id: 'REG-1011',
    eventId: 'evt-1',
    name: 'Jasmine Torres',
    studentId: 'WVSU-2024-0205',
    email: 'jtorres@wvsu.edu.ph',
    department: 'BS Hospitality Management',
    yearLevel: '1st Year',
    attendanceStatus: 'Pending',
    checkInTime: null,
    registrationDate: '2024-11-20T20:00:00Z',
    qrUsed: false,
    token: 'token111'
  },
  {
    id: 'REG-1012',
    eventId: 'evt-3',
    name: 'Miguel Lim',
    studentId: 'WVSU-2024-0219',
    email: 'mlim@wvsu.edu.ph',
    department: 'BS Industrial Technology — Electronics Technology',
    yearLevel: '4th Year',
    attendanceStatus: 'Absent',
    checkInTime: null,
    registrationDate: '2024-11-21T21:00:00Z',
    qrUsed: false,
    token: 'token112'
  }
];
