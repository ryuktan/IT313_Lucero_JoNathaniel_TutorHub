import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, CHECK_IN_RADIUS_M } from '@/constants';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking } from '@/hooks/useCancelBooking';
import { useCheckIn } from '@/hooks/useCheckIn';
import { useSession } from '@/hooks/useSessions';
import {
  cancelReminder,
  getCurrentCoords,
  scheduleSessionReminder,
} from '@/services/device';
import { useReminderStore } from '@/store/useReminderStore';
import { distanceM } from '@/utils/distance';
import { dayFull, errorMessage, timeRange } from '@/utils/format';
import type { SessionsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<SessionsStackParamList, 'SessionDetails'>;

const REMINDER_DELAY_SECONDS = 5; // short delay for testing

export function SessionDetailsScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const { data: session, isLoading, isError, error, refetch } = useSession(sessionId);
  const { data: bookings = [] } = useBookings();

  const booking = useMemo(
    () => bookings.find((item) => item.session_id === sessionId),
    [bookings, sessionId]
  );

  const checkIn = useCheckIn();
  const cancelBooking = useCancelBooking();

  const reminderId = useReminderStore((state) => state.reminders[sessionId]);
  const setReminder = useReminderStore((state) => state.setReminder);
  const clearReminder = useReminderStore((state) => state.clearReminder);

  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) {
      navigation.setOptions({ title: session.subject });
    }
  }, [navigation, session]);

  if (isLoading) {
    return <StatusView state="loading" message="Loading session…" />;
  }

  if (isError || !session) {
    return (
      <StatusView
        state="error"
        message={errorMessage(error, 'Could not load this session.')}
        onRetry={() => void refetch()}
      />
    );
  }

  async function handleCheckIn() {
    if (!booking || !session) return;
    setMessage(null);
    setBusy(true);

    try {
      const result = await getCurrentCoords();
      if (result.status === 'denied') {
        setMessage('Location permission is needed to check in.');
        return;
      }
      if (result.status === 'error') {
        setMessage(result.message);
        return;
      }

      const room = { latitude: session.lat, longitude: session.lng };
      const meters = Math.round(distanceM(result.coords, room));

      if (meters > CHECK_IN_RADIUS_M) {
        setMessage(`You are ${meters} m away. Move closer to check in.`);
        return;
      }

      await checkIn.mutateAsync(booking.id);
      setMessage('Checked in successfully.');
    } catch (err) {
      setMessage(errorMessage(err, 'Could not check you in. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleReminder() {
    if (!session) return;
    setMessage(null);

    try {
      if (reminderId) {
        await cancelReminder(reminderId);
        clearReminder(sessionId);
        setMessage('Reminder canceled.');
        return;
      }

      const id = await scheduleSessionReminder(
        {
          subject: session.subject,
          room: session.room,
          day: session.day,
          start_time: session.start_time,
        },
        REMINDER_DELAY_SECONDS
      );

      if (!id) {
        setMessage('Allow notifications to set a reminder.');
        return;
      }

      setReminder(sessionId, id);
      setMessage('Reminder set.');
    } catch (err) {
      setMessage(errorMessage(err, 'Could not update the reminder.'));
    }
  }

  function handleCancelBooking() {
    if (!booking) return;

    Alert.alert('Cancel booking?', `Remove your booking for ${session?.subject}?`, [
      { text: 'Keep booking', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: () => {
          cancelBooking.mutate(booking.id, {
            onSuccess: () => navigation.goBack(),
            onError: (err) =>
              setMessage(errorMessage(err, 'Could not cancel the booking.')),
          });
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerLetter}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>

      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.meta}>
        {session.category} · {session.seats} seats
      </Text>
      <Text style={styles.description}>{session.description}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Tutor</Text>
        <Text style={styles.infoValue}>{session.tutor}</Text>

        <Text style={styles.infoLabel}>When</Text>
        <Text style={styles.infoValue}>
          {dayFull(session.day)}, {timeRange(session.start_time, session.end_time)}
        </Text>

        <Text style={styles.infoLabel}>Where</Text>
        <Text style={styles.infoValue}>{session.room}</Text>
      </View>

      {booking ? (
        <>
          <Text style={styles.bookedNote}>
            {booking.checked_in ? 'You are checked in for this session.' : 'You booked this session.'}
          </Text>

          {booking.checked_in ? (
            <View style={styles.checkedBadge}>
              <Text style={styles.checkedText}>Checked in</Text>
            </View>
          ) : (
            <View style={styles.buttonRow}>
              <View style={styles.flex}>
                <PrimaryButton
                  title="Check in"
                  onPress={() => void handleCheckIn()}
                  loading={busy || checkIn.isPending}
                />
              </View>
              <View style={styles.gap} />
              <View style={styles.flex}>
                <PrimaryButton
                  title={reminderId ? 'Cancel reminder' : 'Remind me'}
                  onPress={() => void handleReminder()}
                />
              </View>
            </View>
          )}

          {message ? (
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          ) : null}

          <View style={styles.cancelWrap}>
            <PrimaryButton
              title="Cancel booking"
              variant="danger"
              onPress={handleCancelBooking}
              loading={cancelBooking.isPending}
            />
          </View>
        </>
      ) : (
        <PrimaryButton
          title="Book this session"
          onPress={() => navigation.navigate('BookSession', { sessionId })}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  banner: {
    height: 120,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  bannerLetter: { color: COLORS.white, fontSize: 44, fontWeight: '800' },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  description: { fontSize: 14, color: COLORS.text, marginTop: 12, lineHeight: 20 },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoLabel: { fontSize: 11, color: COLORS.muted, marginTop: 8, fontWeight: '600' },
  infoValue: { fontSize: 15, color: COLORS.text, fontWeight: '700', marginTop: 2 },
  bookedNote: { textAlign: 'center', color: COLORS.green, fontWeight: '700', marginTop: 18 },
  checkedBadge: {
    alignSelf: 'center',
    backgroundColor: COLORS.greenBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 10,
  },
  checkedText: { color: '#166534', fontWeight: '700', fontSize: 12 },
  buttonRow: { flexDirection: 'row', marginTop: 14 },
  gap: { width: 12 },
  flex: { flex: 1 },
  messageBox: {
    backgroundColor: COLORS.yellowBg,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  messageText: { color: '#92400E', fontSize: 13, textAlign: 'center' },
  cancelWrap: { marginTop: 20 },
});