import { ImagePlaceholder, PlaceHolderImages } from '@/lib/placeholder-images';

export type Student = {
  id: string;
  name: string;
  email: string;
  cohort: string;
  avatar: ImagePlaceholder;
};

export type Achievement = {
  id: string;
  studentId: string;
  title: string;
  category: 'Academic' | 'Arts' | 'Sports' | 'Community Service' | 'Leadership';
  date: string;
  status: 'Verified' | 'Pending' | 'Rejected';
  description: string;
  evidenceUrl?: string;
  verifiedBy?: string; // Faculty ID
  verifiedDate?: string;
};

export type Cohort = {
  id: string;
  name: string;
};

export const cohorts: Cohort[] = [
  { id: 'c1', name: '2024 Computer Science' },
  { id: 'c2', name: '2024 Fine Arts' },
  { id: 'c3', name: '2023 Business Administration' },
  { id: 'c4', name: '2025 Engineering' },
];

export const students: Student[] = [
  { id: 's1', name: 'Alex Johnson', email: 'alex.j@university.edu', cohort: 'c1', avatar: PlaceHolderImages.find(p => p.id === 'avatar1')! },
  { id: 's2', name: 'Maria Garcia', email: 'maria.g@university.edu', cohort: 'c2', avatar: PlaceHolderImages.find(p => p.id === 'avatar2')! },
  { id: 's3', name: 'James Smith', email: 'james.s@university.edu', cohort: 'c1', avatar: PlaceHolderImages.find(p => p.id === 'avatar3')! },
  { id: 's4', name: 'Priya Patel', email: 'priya.p@university.edu', cohort: 'c4', avatar: PlaceHolderImages.find(p => p.id === 'avatar4')! },
];

export const achievements: Achievement[] = [
  { id: 'a1', studentId: 's1', title: 'Dean\'s List Fall 2023', category: 'Academic', date: '2023-12-15', status: 'Verified', description: 'Achieved a GPA of 3.9 in the Fall 2023 semester.', verifiedBy: 'f1', verifiedDate: '2024-01-10' },
  { id: 'a2', studentId: 's1', title: 'Winner, University Hackathon', category: 'Academic', date: '2024-03-22', status: 'Verified', description: 'Led a team to first place in the annual hackathon with a project on sustainable tech.', verifiedBy: 'f2', verifiedDate: '2024-03-25' },
  { id: 'a3', studentId: 's2', title: 'Lead Role in "Hamlet"', category: 'Arts', date: '2024-04-10', status: 'Verified', description: 'Played the lead role in the university\'s spring production of "Hamlet".', verifiedBy: 'f3', verifiedDate: '2024-04-15' },
  { id: 'a4', studentId: 's3', title: 'Varsity Soccer Captain', category: 'Sports', date: '2023-09-01', status: 'Verified', description: 'Elected captain of the varsity soccer team for the 2023-2024 season.', verifiedBy: 'f4', verifiedDate: '2023-09-05' },
  { id: 'a5', studentId: 's4', title: 'Volunteer at City Shelter', category: 'Community Service', date: '2024-02-18', status: 'Pending', description: 'Completed 40 hours of volunteer work at the downtown city shelter.' },
  { id: 'a6', studentId: 's1', title: 'Published Research Paper', category: 'Academic', date: '2024-05-01', status: 'Pending', description: 'Co-authored a paper on machine learning models, submitted to IEEE conference.' },
  { id: 'a7', studentId: 's2', title: 'Solo Art Exhibition', category: 'Arts', date: '2024-05-20', status: 'Pending', description: 'Held a solo exhibition of paintings at the campus art gallery.' },
  { id: 'a8', studentId: 's3', title: 'Student Government President', category: 'Leadership', date: '2023-08-20', status: 'Verified', description: 'Served as Student Government President for the academic year.', verifiedBy: 'f1', verifiedDate: '2023-08-22' },
];

// Mock faculty user
export const facultyUser = {
  id: 'f1',
  name: 'Dr. Evelyn Reed',
  email: 'e.reed@university.edu',
  avatar: PlaceHolderImages.find(p => p.id === 'avatar5')!,
  role: 'faculty',
};

// Mock student user
export const studentUser = {
  id: 's1',
  name: 'Alex Johnson',
  email: 'alex.j@university.edu',
  avatar: PlaceHolderImages.find(p => p.id === 'avatar1')!,
  role: 'student',
};
