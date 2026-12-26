import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import { distanceM } from '@/utils/distance';
import type { TutorSession } from '@/types/tutoring';

const base: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  description: 'Trees and lists.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

const calculus: TutorSession = {
  ...base,
  id: 2,
  subject: 'Calculus 1',
  tutor: 'Miguel Santos, BSCE 3',
  category: 'Math',
  day: 'Mon',
  start_time: '15:30',
  end_time: '17:00',
  color: '#7C3AED',
};

const touching: TutorSession = {
  ...base,
  id: 3,
  subject: 'Web Development',
  tutor: 'Lea Ramos, BSIT 3',
  day: 'Tue',
  start_time: '14:30',
  end_time: '16:00',
};

describe('filterSessions', () => {
  const sessions = [base, calculus];

  test('filters by subject case-insensitively', () => {
    expect(filterSessions(sessions, 'calculus', 'All')).toHaveLength(1);
    expect(filterSessions(sessions, 'calculus', 'All')[0].id).toBe(2);
  });

  test('filters by tutor name', () => {
    expect(filterSessions(sessions, 'ana cruz', 'All')).toHaveLength(1);
  });

  test('filters by category together with query', () => {
    expect(filterSessions(sessions, '', 'Math')).toHaveLength(1);
    expect(filterSessions(sessions, 'data', 'Math')).toHaveLength(0);
  });
});

describe('hasConflict', () => {
  test('detects overlapping sessions on the same day', () => {
    expect(hasConflict(calculus, [base])?.id).toBe(1);
  });

  test('does not treat touching times as a conflict', () => {
    expect(hasConflict(touching, [{ ...touching, id: 4, start_time: '13:00', end_time: '14:30' }])).toBeNull();
  });

  test('ignores sessions on different days', () => {
    const tuesday = { ...calculus, id: 9, day: 'Tue' as const };
    expect(hasConflict(tuesday, [base])).toBeNull();
  });

  test('returns null for an empty booked list', () => {
    expect(hasConflict(base, [])).toBeNull();
  });
});

describe('distanceM', () => {
  test('returns 0 for identical coordinates', () => {
    expect(distanceM({ latitude: 8.4542, longitude: 124.6319 }, { latitude: 8.4542, longitude: 124.6319 })).toBeCloseTo(0);
  });

  test('returns a reasonable distance for a small offset', () => {
    const d = distanceM({ latitude: 8.4542, longitude: 124.6319 }, { latitude: 8.4549, longitude: 124.6325 });
    expect(d).toBeGreaterThan(50);
    expect(d).toBeLessThan(150);
  });
});