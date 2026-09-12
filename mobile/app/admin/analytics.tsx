import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { AdminAnalytics } from '../../services/resourceService';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

const CARDS: Array<{ key: keyof AdminAnalytics; label: string; icon: string; suffix?: string }> = [
  { key: 'dau', label: 'Daily active users', icon: '📈' },
  { key: 'mau', label: 'Monthly active users', icon: '📊' },
  { key: 'newUsersThisWeek', label: 'New users this week', icon: '🆕' },
  { key: 'totalUsers', label: 'Total users', icon: '👥' },
  { key: 'activeThisWeek', label: 'Active this week', icon: '⚡' },
  { key: 'totalReservations', label: 'Total reservations', icon: '📅' },
  { key: 'totalActivities', label: 'Total activities', icon: '🏃' },
  { key: 'retentionRate', label: 'Weekly retention', icon: '🔁', suffix: '%' },
  { key: 'cancellationRate', label: 'Cancellation rate', icon: '❌', suffix: '%' },
];

export default function AdminAnalyticsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [data, setData] = useState<AdminAnalytics | null>(null);

  useEffect(() => {
    adminService.analytics().then(setData);
  }, []);

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>Real usage metrics computed from live database activity.</Text>
        <View style={styles.grid}>
          {CARDS.map((c) => (
            <View key={c.key} style={styles.card}>
              <Text style={styles.cardIcon}>{c.icon}</Text>
              <Text style={styles.cardValue}>
                {data ? data[c.key] : '—'}
                {data && c.suffix ? c.suffix : ''}
              </Text>
              <Text style={styles.cardLabel}>{c.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { padding: spacing.lg, gap: spacing.lg },
    subtitle: { fontSize: 13, color: colors.textSecondary },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    card: {
      width: '47%',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: 4,
    },
    cardIcon: { fontSize: 20 },
    cardValue: { fontSize: 20, fontWeight: '800', color: colors.text },
    cardLabel: { fontSize: 12, color: colors.textSecondary },
  });
