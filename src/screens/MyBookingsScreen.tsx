import { useCallback, useMemo } from 'react';
import {
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { COLORS, DAYS } from '@/constants';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { dayFull, errorMessage } from '@/utils/format';
import type { Booking, Day, TutorSession } from '@/types/tutoring';
import type { AppTabParamList } from '@/navigation/types';

type BookingWithSession = {
  booking: Booking;
  session: TutorSession;
};

type DaySection = {
  title: string;
  data: BookingWithSession[];
};

export function MyBookingsScreen() {
  const navigation = useNavigation<NavigationProp<AppTabParamList>>();
  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    error: bookingsErrorObj,
    refetch: refetchBookings,
    isRefetching: refetchingBookings,
  } = useBookings();

  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    isError: sessionsError,
    error: sessionsErrorObj,
    refetch: refetchSessions,
    isRefetching: refetchingSessions,
  } = useSessions();

  const sections = useMemo<DaySection[]>(() => {
    const sessionMap = new Map(sessions.map((session) => [session.id, session]));
    const rows: BookingWithSession[] = [];

    for (const booking of bookings) {
      const session = sessionMap.get(booking.session_id);
      if (session) rows.push({ booking, session });
    }

    const grouped = new Map<Day, BookingWithSession[]>();
    for (const day of DAYS) grouped.set(day, []);

    for (const row of rows) {
      grouped.get(row.session.day)?.push(row);
    }

    const result: DaySection[] = [];
    for (const day of DAYS) {
      const list = grouped.get(day) ?? [];
      if (list.length > 0) {
        result.push({ title: dayFull(day), data: list });
      }
    }
    return result;
  }, [bookings, sessions]);

  const handlePress = useCallback(
    (session: TutorSession) => {
      navigation.navigate('SessionsTab', {
        screen: 'SessionDetails',
        params: { sessionId: session.id },
      });
    },
    [navigation]
  );

  const loading = bookingsLoading || sessionsLoading;
  const hasError = bookingsError || sessionsError;
  const error = bookingsErrorObj ?? sessionsErrorObj;

  const refresh = useCallback(() => {
    void refetchBookings();
    void refetchSessions();
  }, [refetchBookings, refetchSessions]);

  if (loading) {
    return <StatusView state="loading" message="Loading your bookings…" />;
  }

  if (hasError) {
    return (
      <StatusView
        state="error"
        message={errorMessage(error, 'Could not load your bookings.')}
        onRetry={refresh}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.booking.id)}
        renderItem={({ item }) => (
          <SessionCard
            session={item.session}
            booked
            checkedIn={item.booking.checked_in}
            onPress={handlePress}
          />
        )}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        contentContainerStyle={styles.content}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            refreshing={refetchingBookings || refetchingSessions}
            onRefresh={refresh}
            tintColor={COLORS.navy}
            colors={[COLORS.navy]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.empty}>You have no bookings yet.</Text>
            <Text style={styles.note}>Only your own bookings appear here (RLS).</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.navy,
    marginTop: 8,
    marginBottom: 8,
  },
  emptyWrap: { alignItems: 'center', marginTop: 40 },
  empty: { fontSize: 14, color: COLORS.muted, fontWeight: '600' },
  note: { fontSize: 12, color: COLORS.muted, marginTop: 8 },
});