import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { Activity } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

function statusColor(status: Activity['status'], colors: ThemeColors) {
  if (status === 'OPEN') return colors.success;
  if (status === 'FULL') return colors.warning;
  return colors.textSecondary;
}

export default function AdminActivitiesScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    adminService
      .activities({})
      .then((r) => setActivities(r.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function confirmDelete(activity: Activity) {
    Alert.alert(t('admin.activities.confirmDeleteTitle'), t('admin.common.cannotBeUndone'), [
      { text: t('common_cancel'), style: 'cancel' },
      {
        text: t('common_delete'),
        style: 'destructive',
        onPress: async () => {
          await adminService.deleteActivity(activity._id);
          setActivities((prev) => prev.filter((a) => a._id !== activity._id));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <FlatList
        data={activities}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading ? (
            <EmptyState title={t('admin.activities.emptyTitle')} description={t('admin.activities.emptyDesc')} />
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={[styles.pill, { backgroundColor: `${statusColor(item.status, colors)}22` }]}>
                <Text style={[styles.pillText, { color: statusColor(item.status, colors) }]}>{item.status}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{item.sport}</Text>
              </View>
              <Text style={styles.meta}>
                {item.date} · {item.startTime}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.meta}>
                {item.participants.length} / {item.maxParticipants} {t('admin.activities.participants')}
              </Text>
              <Pressable onPress={() => confirmDelete(item)}>
                <Text style={styles.deleteText}>{t('common_delete')}</Text>
              </Pressable>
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
    list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    title: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    pill: {
      backgroundColor: `${colors.primary}1a`,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.full,
      alignSelf: 'flex-start',
    },
    pillText: { fontSize: 12, fontWeight: '600', color: colors.primary },
    meta: { fontSize: 13, color: colors.textSecondary },
    deleteText: { fontSize: 13, fontWeight: '700', color: colors.error },
  });
