import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBooking, type CreateBookingInput } from '@/services/bookingsApi';
import { bookingsKey } from './useBookings';

export function useBookSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateBookingInput) => createBooking(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: bookingsKey });
    },
  });
}