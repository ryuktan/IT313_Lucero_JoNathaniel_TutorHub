import { useQuery } from '@tanstack/react-query';
import { fetchBookings } from '@/services/bookingsApi';

export const bookingsKey = ['bookings'] as const;

export function useBookings() {
  return useQuery({
    queryKey: bookingsKey,
    queryFn: fetchBookings,
    staleTime: 1000 * 60,
  });
}