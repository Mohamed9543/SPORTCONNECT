import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { ReportItem } from '../../services/resourceService';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const STATUSES: ReportItem['status'][] = ['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'];

export default function AdminReportsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [reports, setReports] = useState<ReportItem[]>([]);

  function load() {
    adminService.reports({}).then((r) => setReports(r.data));
  }

  useEffect(load, []);

  async function updateStatus(id: string, status: string) {
    await adminService.updateReportStatus(id, status);
    load();
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <FlatList
        data={reports}
        keyExtractor={(r) => r._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState title={t('admin.reports.emptyTitle')} description={t('admin.reports.emptyDesc')} />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.reporter}>
                {item.reporter ? `${item.reporter.firstName} ${item.reporter.lastName}` : t('admin.common.deletedUser')}
              </Text>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{item.targetType}</Text>
              </View>
            </View>
            {item.reporter && <Text style={styles.reporterEmail}>{item.reporter.email}</Text>}
            <Text style={styles.reason}>{item.reason}</Text>
            {item.description && <Text style={styles.description}>{item.description}</Text>}
            <View style={styles.statusRow}>
              {STATUSES.map((s) => {
                const active = item.status === s;
                return (
                  <Pressable
                    key={s}
                    style={[styles.statusPill, active && styles.statusPillActive]}
                    onPress={() => !active && updateStatus(item._id, s)}
                  >
                    <Text style={active ? styles.statusTextActive : styles.statusText}>{s}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    list: { padding: spacing.lg },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.md,
      marginBottom: spacing.sm,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    reporter: { fontWeight: '700', color: colors.text, fontSize: 15 },
    reporterEmail: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
    pill: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    pillText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
    reason: { marginTop: spacing.sm, fontSize: 14, fontWeight: '600', color: colors.text },
    description: { marginTop: 2, fontSize: 13, color: colors.textSecondary },
    statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
    statusPill: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      backgroundColor: colors.background,
    },
    statusPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    statusText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
    statusTextActive: { fontSize: 11, fontWeight: '700', color: '#fff' },
  });
