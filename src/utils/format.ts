import { DAY_FULL } from '@/constants';
import type { Day } from '@/types/tutoring';

export function formatTime(hhmm: string): string {
  const [hours, minutes] = hhmm.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export function scheduleLabel(session: { day: string; start_time: string }): string {
  return `${session.day} ${formatTime(session.start_time)}`;
}

export function timeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

export function dayFull(day: Day): string {
  return DAY_FULL[day];
}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.length > 0) return error.message;
  return fallback;
}