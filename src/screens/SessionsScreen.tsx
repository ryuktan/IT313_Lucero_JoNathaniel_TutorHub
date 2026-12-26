import { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, CATEGORIES } from '@/constants';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { useFilterStore } from '@/store/useFilterStore';
import { errorMessage } from '@/utils/format';
import { filterSessions, type CategoryFilter } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import type { TutorSession } from '@/types/tutoring';
import type { SessionsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<SessionsStackParamList, 'Sessions'>;

const CHIPS: CategoryFilter[] = ['All', ...CATEGORIES];

export function SessionsScreen({ navigation }: Props) {
  const { data: sessions = [], isLoading, isError, error, refetch, isRefetching } = useSessions();
  const { data: bookings = [] } = useBookings();

  const query = useFilterStore((state) => state.query);
  const category = useFilterStore((state) => state.category);
  const setQuery = useFilterStore((state) => state.setQuery);
  const setCategory = useFilterStore((state) => state.setCategory);
  const clear = useFilterStore((state) => state.clear);

  const bookedIds = useMemo(
    () => new Set(bookings.map((booking) => booking.session_id)),
    [bookings]
  );

  const bookedSessions = useMemo(
    () => sessions.filter((session) => bookedIds.has(session.id)),
    [sessions, bookedIds]
  );

  const visibleSessions = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category]
  );

  const handlePress = useCallback(
    (session: TutorSession) => {
      navigation.navigate('SessionDetails', { sessionId: session.id });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<TutorSession>) => {
      const booked = bookedIds.has(item.id);
      const conflict = !booked && hasConflict(item, bookedSessions) !== null;
      return <SessionCard session={item} booked={booked} conflict={conflict} onPress={handlePress} />;
    },
    [bookedIds, bookedSessions, handlePress]
  );

  if (isLoading) {
    return <StatusView state="loading" message="Loading sessions…" />;
  }

  if (isError) {
    return (
      <StatusView
        state="error"
        message={errorMessage(error, 'Could not load sessions.')}
        onRetry={() => void refetch()}
      />
    );
  }

  const showingAll = visibleSessions.length === sessions.length;
  const countLabel = showingAll
    ? `${sessions.length} sessions this week`
    : `${visibleSessions.length} of ${sessions.length} sessions`;

  const hasActiveFilter = query.length > 0 || category !== 'All';

  return (
    <View style={styles.screen}>
      <View style={styles.controls}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search subject or tutor"
          placeholderTextColor={COLORS.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.search}
          accessibilityLabel="Search sessions"
        />

        <View style={styles.chipsRow}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={CHIPS}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <FilterChip label={item} selected={category === item} onPress={() => setCategory(item)} />
            )}
            contentContainerStyle={styles.chipsContent}
          />
        </View>

        <View style={styles.countRow}>
          <Text style={styles.count}>{countLabel}</Text>
          {hasActiveFilter ? (
            <Pressable onPress={clear} accessibilityRole="button">
              <Text style={styles.clear}>Clear</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <FlatList
        data={visibleSessions}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        initialNumToRender={6}
        windowSize={5}
        removeClippedSubviews
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={COLORS.navy}
            colors={[COLORS.navy]}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No sessions match your search.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  controls: { paddingTop: 12, paddingHorizontal: 16 },
  search: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
  },
  chipsRow: { marginTop: 12, marginHorizontal: -16 },
  chipsContent: { paddingHorizontal: 16 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  count: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  clear: { fontSize: 12, color: COLORS.navy, fontWeight: '700' },
  list: { padding: 16, paddingBottom: 32 },
  empty: { textAlign: 'center', color: COLORS.muted, marginTop: 32, fontSize: 14 },
});