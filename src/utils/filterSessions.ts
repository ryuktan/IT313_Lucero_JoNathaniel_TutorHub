import type { Category, TutorSession } from '@/types/tutoring';

export type CategoryFilter = Category | 'All';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: CategoryFilter
): TutorSession[] {
  const q = query.trim().toLowerCase();

  return sessions.filter((session) => {
    if (category !== 'All' && session.category !== category) return false;
    if (q.length === 0) return true;
    return (
      session.subject.toLowerCase().includes(q) ||
      session.tutor.toLowerCase().includes(q)
    );
  });
}