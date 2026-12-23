import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants';

export function SplashScreen() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>TutorHub</Text>
      <Text style={styles.subtitle}>Sign in to book a peer tutor.</Text>
      <ActivityIndicator color={COLORS.white} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.navy,
  },
  title: { fontSize: 34, fontWeight: '800', color: COLORS.white },
  subtitle: { fontSize: 14, color: '#C7D2FE', marginTop: 8 },
  spinner: { marginTop: 24 },
});