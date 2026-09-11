import { View, Text, StyleSheet } from 'react-native';
import { spacing } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export function EmptyState({ title, description }: { title: string; description?: string }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
    title: { fontSize: 15, fontWeight: '600', color: colors.text },
    description: { fontSize: 13, color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
  });
