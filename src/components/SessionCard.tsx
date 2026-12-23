import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants';
import { scheduleLabel } from '@/utils/format';
import type { TutorSession } from '@/types/tutoring';

type Props = {
  session: TutorSession;
  booked?: boolean;
  checkedIn?: boolean;
  conflict?: boolean;
  onPress: (session: TutorSession) => void;
};

function SessionCardComponent({ session, booked, checkedIn, conflict, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${session.subject} by ${session.tutor}`}
      onPress={() => onPress(session)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.avatarText}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {booked ? (
            <View style={[styles.badge, checkedIn ? styles.badgeGreen : styles.badgeYellow]}>
              <Text style={[styles.badgeText, checkedIn ? styles.badgeTextGreen : styles.badgeTextYellow]}>
                {checkedIn ? 'Checked in' : 'Booked'}
              </Text>
            </View>
          ) : null}
          {conflict ? (
            <View style={[styles.badge, styles.badgeRed]}>
              <Text style={[styles.badgeText, styles.badgeTextRed]}>Conflict</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.meta}>
          {session.category} · {scheduleLabel(session)}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = memo(SessionCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
      default: {},
    }),
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  body: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  subject: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flexShrink: 1,
  },
  meta: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  description: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 6,
    lineHeight: 17,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeYellow: { backgroundColor: COLORS.yellowBg },
  badgeGreen: { backgroundColor: COLORS.greenBg },
  badgeRed: { backgroundColor: COLORS.redBg },
  badgeText: { fontSize: 10, fontWeight: '700' },
  badgeTextYellow: { color: '#92400E' },
  badgeTextGreen: { color: '#166534' },
  badgeTextRed: { color: '#991B1B' },
});