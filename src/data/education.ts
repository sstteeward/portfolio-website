import { GraduationCap, Monitor, School, BookOpen } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface Education {
  school: string;
  program: string;
  years: string;
  status: 'current' | 'completed';
  statusLabel: string;
  icon: LucideIcon;
}

export const EDUCATION: Education[] = [
  {
    school: 'Asian College of Science and Technology, Dumaguete City',
    program: 'Bachelor of Science in Information Technology',
    years: 'Expected 2027',
    status: 'current',
    statusLabel: '4th Year · Currently Studying',
    icon: GraduationCap,
  },
  {
    school: 'Asian College of Science and Technology, Dumaguete City',
    program: 'Diploma in Information Technology',
    years: '2026',
    status: 'completed',
    statusLabel: 'Completed',
    icon: Monitor,
  },
  {
    school: 'San Miguel National High School, Bacong',
    program: 'Junior High School & Senior High School',
    years: '2017 – 2023',
    status: 'completed',
    statusLabel: 'Completed',
    icon: School,
  },
  {
    school: 'San Miguel Elementary School, Bacong',
    program: 'Elementary Education',
    years: '2017',
    status: 'completed',
    statusLabel: 'Completed',
    icon: BookOpen,
  },
];
