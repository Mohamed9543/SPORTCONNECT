import { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import { getApiErrorMessage } from '../../services/api';
import type { Club } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { Star } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { useLanguage } from '../../contexts/LanguageContext';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export default function AdminClubsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    adminService
      .clubs({})
      .then((r) => setClubs(r.data))
      .catch((err) => Alert.alert(t('admin.clubs.failedLoad'), getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(club: Club, status: string) {
    if (club.status === status) return;
    const previous = club.status;
    setBusyId(club._id);
    setClubs((prev) => prev.map((c) => (c._id === club._id ? { ...c, status } : c)));
    try {
      await adminService.moderateClub(club._id, status);
    } catch (err) {
      setClubs((prev) => prev.map((c) => (c._id === club._id ? { ...c, status: previous } : c)));
      Alert.alert(t('admin.common.failedUpdateStatus'), getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function toggleVerified(club: Club) {
    const nextVerified = !club.verified;
    setBusyId(club._id);
    setClubs((prev) => prev.map((c) => (c._id === club._id ? { ...c, verified: nextVerified } : c)));
    try {
      await adminService.setClubVerified(club._id, nextVerified);
    } catch (err) {
      setClubs((prev) => prev.map((c) => (c._id === club._id ? { ...c, verified: club.verified } : c)));
      Alert.alert(t('admin.common.failedUpdateVerification'), getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <FlatList
        data={clubs}
        keyExtractor={(c) => c._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={!loading ? <EmptyState title={t('admin.clubs.emptyTitle')} /> : null}
        renderItem={({ item }) => {
          const busy = busyId === item._id;
          return (
            <View style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={styles.name}>{item.name}</Text>
                {item.verified && <Text style={styles.verifiedBadge}>{t('admin.common.verifiedBadge')}</Text>}
              </View>
              <Text style={styles.meta}>{item.sports.join(', ') || t('admin.clubs.noSports')}</Text>
              <IconText icon={Star} size={13} color={colors.warning} fill={colors.warning} style={styles.meta}>{item.rating.toFixed(1)}</IconText>
              <Text style={styles.statusLabel}>
                {t('admin.common.statusLabel')} {item.status}
              </Text>

              <View style={styles.pillRow}>
                {STATUSES.map((s) => {
                  const active = item.status === s;
                  return (
                    <Pressable
                      key={s}
                      disabled={busy}
                      style={[styles.pill, active && styles.pillActive]}
                      onPress={() => updateStatus(item, s)}
                    >
                      <Text style={active ? styles.pillTextActive : styles.pillText}>{s}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                disabled={busy}
                style={[styles.verifyButton, item.verified && styles.verifyButtonActive]}
                onPress={() => toggleVerified(item)}
              >
                <Text style={item.verified ? styles.verifyButtonTextActive : styles.verifyButtonText}>
                  {item.verified ? t('admin.common.verifiedBadge') : t('admin.common.markVerified')}
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    list: { padding: spacing.lg, gap: spacing.md },
    row: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.xs,
    },
    rowHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    name: { fontSize: 15, fontWeight: '700', color: colors.text },
    verifiedBadge: { fontSize: 12, fontWeight: '600', color: colors.primary },
    meta: { fontSize: 13, color: colors.textSecondary },
    statusLabel: { fontSize: 12, fontWeight: '600', color: colors.text, marginTop: 2 },
    pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
    pill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 6,
      borderRadius: radius.full,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    pillText: { fontSize: 11, fontWeight: '600', color: colors.text },
    pillTextActive: { fontSize: 11, fontWeight: '700', color: '#fff' },
    verifyButton: {
      marginTop: spacing.sm,
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.background,
    },
    verifyButtonActive: { backgroundColor: colors.primary },
    verifyButtonText: { fontSize: 13, fontWeight: '600', color: colors.primary },
    verifyButtonTextActive: { fontSize: 13, fontWeight: '700', color: '#fff' },
  });
