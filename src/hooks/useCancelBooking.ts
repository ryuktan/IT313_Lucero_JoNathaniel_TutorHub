import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteBooking } from '@/services/bookingsApi';
import { bookingsKey } from './useBookings';

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) => deleteBooking(bookingId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: bookingsKey });
    },
  });
}