import { fireEvent, render, screen } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import type { TutorSession } from '@/types/tutoring';

const session: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  description: 'Linked lists, stacks, queues, and trees.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

describe('SessionCard', () => {
  test('renders subject, category/schedule, and description', async () => {
    await render(<SessionCard session={session} onPress={jest.fn()} />);

    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Programming · Mon 3:00 PM')).toBeTruthy();
    expect(screen.getByText(/Linked lists/)).toBeTruthy();
  });

  test('shows Booked badge and calls onPress when tapped', async () => {
    const onPress = jest.fn();
    await render(<SessionCard session={session} booked onPress={onPress} />);

    expect(screen.getByText('Booked')).toBeTruthy();

    await fireEvent.press(screen.getByText('Data Structures'));

    expect(onPress).toHaveBeenCalledWith(session);
  });
});