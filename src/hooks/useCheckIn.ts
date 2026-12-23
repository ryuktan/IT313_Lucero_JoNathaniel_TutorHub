import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateCheckIn } from '@/services/bookingsApi';
import { bookingsKey } from './useBookings';

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) => updateCheckIn(bookingId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: bookingsKey });
    },
  });
}