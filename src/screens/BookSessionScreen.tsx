import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS } from '@/constants';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { useSession, useSessions } from '@/hooks/useSessions';
import { DuplicateBookingError } from '@/services/bookingsApi';
import { errorMessage, timeRange } from '@/utils/format';
import { hasConflict } from '@/utils/hasConflict';
import type { SessionsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<SessionsStackParamList, 'BookSession'>;

const STUDENT_ID_PATTERN = /^\d{10}$/;

export function BookSessionScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const { data: session, isLoading, isError, error, refetch } = useSession(sessionId);
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookSession = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<{ studentId?: string; topic?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const conflict = useMemo(() => {
    if (!session) return null;
    const bookedIds = new Set(bookings.map((item) => item.session_id));
    const bookedSessions = sessions.filter((item) => bookedIds.has(item.id));
    return hasConflict(session, bookedSessions);
  }, [session, sessions, bookings]);

  if (isLoading) {
    return <StatusView state="loading" message="Loading booking form…" />;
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

  function validate(): boolean {
    const next: { studentId?: string; topic?: string } = {};
    if (!STUDENT_ID_PATTERN.test(studentId.trim())) {
      next.studentId = 'A student ID has 10 digits.';
    }
    if (topic.trim().length < 5) {
      next.topic = 'Describe the topic in at least 5 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    setFormError(null);
    if (!validate()) return;

    try {
      await bookSession.mutateAsync({
        session_id: sessionId,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });
      navigation.goBack();
    } catch (err) {
      if (err instanceof DuplicateBookingError) {
        setFormError('You already booked this session.');
        return;
      }
      setFormError(errorMessage(err, 'Could not save your booking. Please try again.'));
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Book {session.subject}</Text>
        <Text style={styles.subheading}>
          {session.tutor} · {session.room}
        </Text>

        {conflict ? (
          <View style={styles.conflictBox}>
            <Text style={styles.conflictTitle}>Schedule conflict</Text>
            <Text style={styles.conflictText}>
              You already booked {conflict.subject} on {conflict.day}{' '}
              {timeRange(conflict.start_time, conflict.end_time)}.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Student ID"
          value={studentId}
          onChangeText={setStudentId}
          placeholder="20233012"
          keyboardType="number-pad"
          maxLength={10}
          error={errors.studentId}
        />

        <FormField
          label="What do you need help with?"
          value={topic}
          onChangeText={setTopic}
          placeholder="Linked lists and queue exercises"
          multiline
          numberOfLines={4}
          style={styles.topicInput}
          error={errors.topic}
        />

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <PrimaryButton
          title={conflict ? 'Book anyway' : 'Book session'}
          onPress={() => void handleSubmit()}
          loading={bookSession.isPending}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  subheading: { fontSize: 13, color: COLORS.muted, marginTop: 4, marginBottom: 16 },
  conflictBox: {
    backgroundColor: COLORS.yellowBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  conflictTitle: { fontWeight: '800', color: '#92400E', fontSize: 13 },
  conflictText: { color: '#92400E', fontSize: 13, marginTop: 4, lineHeight: 18 },
  topicInput: { minHeight: 90, textAlignVertical: 'top' },
  formError: { color: COLORS.red, fontSize: 13, marginBottom: 14 },
});