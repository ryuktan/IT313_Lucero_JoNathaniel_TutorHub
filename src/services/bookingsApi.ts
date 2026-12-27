import { supabase, friendlyDbError } from './supabase';
import type { Booking } from '@/types/tutoring';

export class DuplicateBookingError extends Error {
  constructor() {
    super('You already booked this session.');
    this.name = 'DuplicateBookingError';
  }
}

export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw new Error(friendlyDbError(error.message, 'Could not load your bookings.'));
  return (data ?? []) as Booking[];
}

export type CreateBookingInput = {
  session_id: number;
  student_id: string;
  topic: string;
};

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const { data, error } = await supabase.from('bookings').insert(input).select().single();

  if (error) {
    if (error.code === '23505') throw new DuplicateBookingError();
    throw new Error(friendlyDbError(error.message, 'Could not save your booking. Please try again.'));
  }
  return data as Booking;
}

export async function deleteBooking(bookingId: number): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
  if (error) throw new Error(friendlyDbError(error.message, 'Could not cancel the booking. Please try again.'));
}

export async function updateCheckIn(bookingId: number): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) throw new Error(friendlyDbError(error.message, 'Could not check you in. Please try again.'));
  return data as Booking;
}