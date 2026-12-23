import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from '@/constants';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'solid' | 'outline' | 'danger';
};

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'solid',
}: Props) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'solid' && styles.solid,
        variant === 'outline' && styles.outline,
        variant === 'danger' && styles.danger,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? COLORS.navy : COLORS.white} />
      ) : (
        <Text
          style={[
            styles.text,
            variant === 'outline' && styles.textOutline,
            variant === 'danger' && styles.textDanger,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: { backgroundColor: COLORS.navy },
  outline: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.navy },
  danger: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.red },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  text: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  textOutline: { color: COLORS.navy },
  textDanger: { color: COLORS.red },
});