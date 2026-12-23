import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants';
import { PrimaryButton } from './PrimaryButton';

type Props = {
  state: 'loading' | 'error' | 'empty';
  message: string;
  onRetry?: () => void;
};

export function StatusView({ state, message, onRetry }: Props) {
  return (
    <View style={styles.wrap}>
      {state === 'loading' ? <ActivityIndicator color={COLORS.navy} size="large" /> : null}
      <Text style={[styles.message, state === 'error' && styles.error]}>{message}</Text>
      {state === 'error' && onRetry ? (
        <View style={styles.button}>
          <PrimaryButton title="Try again" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { marginTop: 12, fontSize: 14, color: COLORS.muted, textAlign: 'center' },
  error: { color: COLORS.red },
  button: { marginTop: 16, alignSelf: 'stretch' },
});