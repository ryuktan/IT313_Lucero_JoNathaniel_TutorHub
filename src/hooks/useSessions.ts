import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchSession, fetchSessions } from '@/services/sessionsApi';
import type { TutorSession } from '@/types/tutoring';

export const sessionsKey = ['sessions'] as const;
export const sessionKey = (id: number) => ['sessions', id] as const;

const FIVE_MINUTES = 1000 * 60 * 5;

export function useSessions() {
  return useQuery({
    queryKey: sessionsKey,
    queryFn: fetchSessions,
    staleTime: FIVE_MINUTES,
  });
}

export function useSession(sessionId: number) {
  const queryClient = useQueryClient();
  const cached = queryClient
    .getQueryData<TutorSession[]>(sessionsKey)
    ?.find((session) => session.id === sessionId);

  return useQuery({
    queryKey: sessionKey(sessionId),
    queryFn: () => fetchSession(sessionId),
    staleTime: FIVE_MINUTES,
    ...(cached ? { initialData: cached } : {}),
  });
}