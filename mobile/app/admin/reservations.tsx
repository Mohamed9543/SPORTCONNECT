import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { Reservation } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const FILTER_KEYS: Array<{ labelKey: string; value: string }> = [
  { labelKey: 'admin.reservations.filterAll', value: '' },
  { labelKey: 'admin.reservations.filterPending', value: 'PENDING' },
  { labelKey: 'admin.reservations.filterConfirmed', value: 'CONFIRMED' },
  { labelKey: 'admin.reservations.filterCancelled', value: 'CANCELLED' },
  { labelKey: 'admin.reservations.filterCompleted', value: 'COMPLETED' },
];

export default function AdminReservationsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [status, setStatus] = useState('');

  function facilityName(facility: Reservation['facility']): string {
    if (typeof facility === 'string') return t('admin.reservations.facilityFallback');
    return facility?.name || t('admin.reservations.facilityFallback');
  }

  useEffect(() => {
    adminService.reservations({ status: status || undefined }).then((r) => setReservations(r.data));
  }, [status]);

  function statusColor(s: Reservation['status']) {
    switch (s) {
      case 'CONFIRMED':
        return colors.success;
      case 'PENDING':
        return colors.warning;
      case 'CANCELLED':
        return colors.error;
      case 'COMPLETED':
      default:
        return colors.textSecondary;
    }
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.filterRow}>
        {FILTER_KEYS.map((f) => {
          const active = status === f.value;
          return (
            <Pressable
              key={f.value}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setStatus(f.value)}
            >
              <Text style={active ? styles.filterTextActive : styles.filterText}>{t(f.labelKey)}</Text>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        data={reservations}
        keyExtractor={(r) => r._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title={t('admin.reservations.emptyTitle')} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.facility}>{facilityName(item.facility)}</Text>
              <View style={[styles.statusPill, { borderColor: statusColor(item.status) }]}>
                <Text style={[styles.statusText, { color: statusColor(item.status) }]}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.detail}>
              {item.date} · {item.startTime} - {item.endTime}
            </Text>
            <Text style={styles.detail}>{item.price} DT</Text>
            {item.bookingCode && <Text style={styles.bookingCode}>{item.bookingCode}</Text>}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    filterRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    filterPill: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      backgroundColor: colors.surface,
    },
    filterPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
    filterTextActive: { fontSize: 12, fontWeight: '600', color: '#fff' },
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
    facility: { fontWeight: '700', color: colors.text, fontSize: 15 },
    statusPill: { borderWidth: 1, borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 2 },
    statusText: { fontSize: 11, fontWeight: '700' },
    detail: { marginTop: spacing.xs, fontSize: 13, color: colors.textSecondary },
    bookingCode: {
      marginTop: spacing.xs,
      fontSize: 12,
      color: colors.text,
      fontFamily: 'monospace',
    },
  });
