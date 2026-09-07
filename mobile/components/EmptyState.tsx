import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../constants/theme';

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
  title: { fontSize: 15, fontWeight: '600', color: colors.text },
  description: { fontSize: 13, color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
});
