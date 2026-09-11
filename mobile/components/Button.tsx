import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import type { PressableProps } from 'react-native';
import { radius, spacing } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

interface Props extends PressableProps {
  label: string;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
}

export function Button({ label, variant = 'primary', loading, disabled, style, ...props }: Props) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      style={[styles.base, isPrimary ? styles.primary : styles.secondary, (disabled || loading) && styles.disabled, style as any]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#fff' : colors.primary} />
      ) : (
        <Text style={isPrimary ? styles.primaryText : styles.secondaryText}>{label}</Text>
      )}
    </Pressable>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    },
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    disabled: { opacity: 0.5 },
    primaryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
    secondaryText: { color: colors.text, fontWeight: '600', fontSize: 15 },
  });
