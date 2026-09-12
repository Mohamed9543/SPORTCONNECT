import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { GroupItem } from '../../services/resourceService';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function AdminGroupsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    adminService
      .groups({})
      .then((r) => setGroups(r.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function confirmDelete(group: GroupItem) {
    Alert.alert('Delete this group?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await adminService.deleteGroup(group._id);
          setGroups((prev) => prev.filter((g) => g._id !== group._id));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <FlatList
        data={groups}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading ? <EmptyState title="No groups" description="There are no groups to manage right now." /> : null
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.row}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{item.sport}</Text>
              </View>
              <Text style={styles.meta}>{item.city}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.meta}>{item.memberCount} members</Text>
              <Pressable onPress={() => confirmDelete(item)}>
                <Text style={styles.deleteText}>Delete</Text>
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
    title: { fontSize: 15, fontWeight: '700', color: colors.text },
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
