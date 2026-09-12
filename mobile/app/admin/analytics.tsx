import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { AdminAnalytics } from '../../services/resourceService';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const CARD_KEYS: Array<{ key: keyof AdminAnalytics; labelKey: string; icon: string; suffix?: string }> = [
  { key: 'dau', labelKey: 'admin.analytics.dau', icon: '📈' },
  { key: 'mau', labelKey: 'admin.analytics.mau', icon: '📊' },
  { key: 'newUsersThisWeek', labelKey: 'admin.analytics.newUsersThisWeek', icon: '🆕' },
  { key: 'totalUsers', labelKey: 'admin.analytics.totalUsers', icon: '👥' },
  { key: 'activeThisWeek', labelKey: 'admin.analytics.activeThisWeek', icon: '⚡' },
  { key: 'totalReservations', labelKey: 'admin.analytics.totalReservations', icon: '📅' },
  { key: 'totalActivities', labelKey: 'admin.analytics.totalActivities', icon: '🏃' },
  { key: 'retentionRate', labelKey: 'admin.analytics.retentionRate', icon: '🔁', suffix: '%' },
  { key: 'cancellationRate', labelKey: 'admin.analytics.cancellationRate', icon: '❌', suffix: '%' },
];

export default function AdminAnalyticsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [data, setData] = useState<AdminAnalytics | null>(null);

  useEffect(() => {
    adminService.analytics().then(setData);
  }, []);

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>{t('admin.analytics.subtitle')}</Text>
        <View style={styles.grid}>
          {CARD_KEYS.map((c) => (
            <View key={c.key} style={styles.card}>
              <Text style={styles.cardIcon}>{c.icon}</Text>
              <Text style={styles.cardValue}>
                {data ? data[c.key] : '—'}
                {data && c.suffix ? c.suffix : ''}
              </Text>
              <Text style={styles.cardLabel}>{t(c.labelKey)}</Text>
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
