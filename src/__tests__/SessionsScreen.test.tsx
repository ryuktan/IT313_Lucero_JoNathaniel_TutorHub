import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { SessionsScreen } from '@/screens/SessionsScreen';
import * as sessionsApi from '@/services/sessionsApi';
import * as bookingsApi from '@/services/bookingsApi';
import { useFilterStore } from '@/store/useFilterStore';
import type { TutorSession } from '@/types/tutoring';

jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
  fetchSession: jest.fn(),
}));

jest.mock('@/services/bookingsApi', () => ({
  fetchBookings: jest.fn(),
  createBooking: jest.fn(),
  deleteBooking: jest.fn(),
  updateCheckIn: jest.fn(),
  DuplicateBookingError: class DuplicateBookingError extends Error {},
}));

// Replace only FlatList so VirtualizedList does not keep act() pending.
// Do NOT mock the whole react-native package: spreading it evaluates DevMenu.
jest.mock('react-native/Libraries/Lists/FlatList', () => {
  const React = require('react');
  const { View } = require('react-native');

  const MockFlatList = ({
    data = [],
    renderItem,
    keyExtractor,
    ListEmptyComponent,
  }: any) => {
    if (!data || data.length === 0) {
      return React.createElement(View, null, ListEmptyComponent ?? null);
    }

    return React.createElement(
      View,
      null,
      data.map((item: any, index: number) =>
        React.createElement(
          React.Fragment,
          { key: keyExtractor ? keyExtractor(item, index) : String(index) },
          renderItem({
            item,
            index,
            separators: {
              highlight: () => {},
              unhighlight: () => {},
              updateProps: () => {},
            },
          })
        )
      )
    );
  };

  return { __esModule: true, default: MockFlatList };
});

const mockSession: TutorSession = {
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

function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
  const navigation = { navigate: jest.fn() } as never;

  return render(
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <SessionsScreen
          navigation={navigation}
          route={{ key: 'Sessions', name: 'Sessions' } as never}
        />
      </NavigationContainer>
    </QueryClientProvider>
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useFilterStore.setState({ query: '', category: 'All' });
    (bookingsApi.fetchBookings as jest.Mock).mockResolvedValue([]);
  });

  test('shows sessions loaded from the service', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockResolvedValue([mockSession]);

    await renderScreen();

    expect(await screen.findByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('1 sessions this week')).toBeTruthy();
  });

  test('shows error view with retry when the service fails', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockRejectedValue(
      new Error('Network down')
    );

    await renderScreen();

    expect(await screen.findByText('Network down')).toBeTruthy();
    expect(screen.getByText('Try again')).toBeTruthy();

    await fireEvent.press(screen.getByText('Try again'));

    await waitFor(() =>
      expect(sessionsApi.fetchSessions).toHaveBeenCalledTimes(2)
    );
  });
});