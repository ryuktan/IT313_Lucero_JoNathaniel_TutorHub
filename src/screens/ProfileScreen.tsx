import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS } from '@/constants';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { signOut } from '@/services/authApi';
import { pickPhotoFromLibrary, takePhotoWithCamera } from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { errorMessage } from '@/utils/format';

export function ProfileScreen() {
  const { session } = useAuth();
  const { data: bookings = [] } = useBookings();
  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);

  const [permissionNote, setPermissionNote] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const email = session?.user.email ?? 'Signed in';
  const checkedInCount = bookings.filter((booking) => booking.checked_in).length;

  async function handlePick(source: 'library' | 'camera') {
    setPermissionNote(null);
    setError(null);

    try {
      const result =
        source === 'library' ? await pickPhotoFromLibrary() : await takePhotoWithCamera();

      if (result.status === 'ok') {
        setPhotoUri(result.uri);
        return;
      }

      if (result.status === 'denied') {
        setPermissionNote(
          result.blocked
            ? 'Camera permission: Blocked. Open Settings to allow it.'
            : 'Permission is needed to choose a photo.'
        );
      }
    } catch (err) {
      setError(errorMessage(err, 'Could not update your photo.'));
    }
  }

  async function handleLogout() {
    setError(null);
    setLoggingOut(true);
    try {
      setPhotoUri(null);
      await signOut();
    } catch (err) {
      setError(errorMessage(err, 'Could not log out. Please try again.'));
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.avatarWrap}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>No photo</Text>
          </View>
        )}
      </View>

      <Text style={styles.email}>{email}</Text>
      <Text style={styles.stats}>
        {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} · {checkedInCount}{' '}
        checked in
      </Text>

      <View style={styles.buttonRow}>
        <View style={styles.flex}>
          <PrimaryButton title="Choose photo" onPress={() => void handlePick('library')} />
        </View>
        <View style={styles.gap} />
        <View style={styles.flex}>
          <PrimaryButton
            title="Take photo"
            variant="outline"
            onPress={() => void handlePick('camera')}
          />
        </View>
      </View>

      {permissionNote ? (
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>{permissionNote}</Text>
          {permissionNote.includes('Blocked') ? (
            <Pressable onPress={() => void Linking.openSettings()} style={styles.settingsLink}>
              <Text style={styles.settingsText}>Open Settings</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.logoutWrap}>
        <Pressable onPress={() => void handleLogout()} disabled={loggingOut}>
          {loggingOut ? (
            <ActivityIndicator color={COLORS.red} />
          ) : (
            <Text style={styles.logout}>Log out</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, alignItems: 'center' },
  avatarWrap: { marginTop: 12, marginBottom: 16 },
  avatar: { width: 120, height: 120, borderRadius: 60 },
  placeholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
  },
  placeholderText: { color: COLORS.muted, fontSize: 13 },
  email: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  stats: { fontSize: 13, color: COLORS.muted, marginTop: 4, marginBottom: 20 },
  buttonRow: { flexDirection: 'row', alignSelf: 'stretch' },
  flex: { flex: 1 },
  gap: { width: 12 },
  noteBox: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginTop: 16,
  },
  noteText: { fontSize: 13, color: COLORS.text },
  settingsLink: { marginTop: 8 },
  settingsText: { color: COLORS.navy, fontWeight: '700' },
  error: { color: COLORS.red, marginTop: 14, textAlign: 'center' },
  logoutWrap: { marginTop: 30 },
  logout: { color: COLORS.red, fontWeight: '700', fontSize: 15 },
});