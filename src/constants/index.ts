import type { Category, Day } from '@/types/tutoring';

export const COLORS = {
  navy: '#1E1B4B',
  background: '#F5F6FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  text: '#111827',
  muted: '#6B7280',
  yellow: '#F59E0B',
  yellowBg: '#FEF3C7',
  green: '#16A34A',
  greenBg: '#DCFCE7',
  red: '#DC2626',
  redBg: '#FEE2E2',
  white: '#FFFFFF',
} as const;

export const CATEGORIES: Category[] = [
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DAY_FULL: Record<Day, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

export const CHECK_IN_RADIUS_M = 200;