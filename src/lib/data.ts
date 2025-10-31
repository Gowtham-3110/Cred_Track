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
  date: string; // Should be ISO string
  verificationStatus: 'verified' | 'pending' | 'rejected'; // Changed from 'status'
  description: string;
  supportingEvidenceLink?: string;
  verifiedBy?: string; // Faculty ID
  uploadDate: string; // ISO string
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
