import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

export type PhotoResult =
  | { status: 'ok'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied'; blocked: boolean };

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
};

export async function pickPhotoFromLibrary(): Promise<PhotoResult> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return { status: 'denied', blocked: !perm.canAskAgain };
  const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
  if (result.canceled || result.assets.length === 0) return { status: 'canceled' };
  return { status: 'ok', uri: result.assets[0].uri };
}

export async function takePhotoWithCamera(): Promise<PhotoResult> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return { status: 'denied', blocked: !perm.canAskAgain };
  const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
  if (result.canceled || result.assets.length === 0) return { status: 'canceled' };
  return { status: 'ok', uri: result.assets[0].uri };
}

export type Coords = { latitude: number; longitude: number };

export type CoordsResult =
  | { status: 'ok'; coords: Coords }
  | { status: 'denied' }
  | { status: 'error'; message: string };

export async function getCurrentCoords(): Promise<CoordsResult> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) return { status: 'denied' };

  try {
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return {
      status: 'ok',
      coords: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
    };
  } catch {
    return {
      status: 'error',
      message: 'Could not read your location. Move somewhere open and try again.',
    };
  }
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationChannel(): Promise<void> {
  await Notifications.setNotificationChannelAsync('reminders', {
    name: 'Session reminders',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

export async function scheduleSessionReminder(
  session: { subject: string; room: string; day: string; start_time: string },
  seconds: number
): Promise<string | null> {
  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  if (!granted) {
    const requested = await Notifications.requestPermissionsAsync();
    granted = requested.granted;
  }
  if (!granted) return null;

  await ensureNotificationChannel();

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Reminder: ${session.subject}`,
      body: `${session.subject} is at ${session.room} (${session.day} ${session.start_time}).`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      repeats: false,
      channelId: 'reminders',
    },
  });
}

export async function cancelReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}