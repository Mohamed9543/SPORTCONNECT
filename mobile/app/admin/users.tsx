import { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import { getApiErrorMessage } from '../../services/api';
import type { User } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminUsersScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback((search: string) => {
    setLoading(true);
    adminService
      .users({ search: search || undefined })
      .then((r) => setUsers(r.data))
      .catch((err) => Alert.alert(t('admin.users.failedLoad'), getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [t]);

  useEffect(() => {
    const handle = setTimeout(() => load(query), 350);
    return () => clearTimeout(handle);
  }, [query, load]);

  async function toggleSuspension(user: User) {
    const nextSuspended = !user.isSuspended;
    setBusyId(user._id);
    setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isSuspended: nextSuspended } : u)));
    try {
      await adminService.setUserSuspension(user._id, nextSuspended);
    } catch (err) {
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isSuspended: user.isSuspended } : u)));
      Alert.alert(t('admin.users.failedUpdate'), getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  function confirmDelete(user: User) {
    Alert.alert(t('admin.users.confirmDeleteTitle'), t('admin.users.confirmDeleteMsg'), [
      { text: t('common_cancel'), style: 'cancel' },
      {
        text: t('common_delete'),
        style: 'destructive',
        onPress: async () => {
          setBusyId(user._id);
          try {
            await adminService.deleteUser(user._id);
            setUsers((prev) => prev.filter((u) => u._id !== user._id));
          } catch (err) {
            Alert.alert(t('admin.users.failedDelete'), getApiErrorMessage(err));
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder={t('admin.users.searchPlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>

      <FlatList
        data={users}
        keyExtractor={(u) => u._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading ? <EmptyState title={t('admin.users.emptyTitle')} description={t('admin.users.emptyDesc')} /> : null
        }
        renderItem={({ item }) => {
          const busy = busyId === item._id;
          return (
            <View style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={styles.name}>
                  {item.firstName} {item.lastName}
                </Text>
                <Text style={styles.rolePill}>{item.role}</Text>
              </View>
              <Text style={styles.email}>{item.email}</Text>
              <View style={styles.statusRow}>
                <Text style={item.isSuspended ? styles.statusSuspended : styles.statusActive}>
                  {item.isSuspended ? t('admin.users.statusSuspended') : t('admin.users.statusActive')}
                </Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  style={[styles.actionButton, styles.suspendButton]}
                  disabled={busy}
                  onPress={() => toggleSuspension(item)}
                >
                  <Text style={styles.suspendButtonText}>
                    {item.isSuspended ? t('admin.users.reactivate') : t('admin.users.suspend')}
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.actionButton, styles.deleteButton]}
                  disabled={busy}
                  onPress={() => confirmDelete(item)}
                >
                  <Text style={styles.deleteButtonText}>{t('common_delete')}</Text>
                </Pressable>
              </View>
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
    header: { padding: spacing.lg, paddingBottom: spacing.sm },
    search: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      padding: spacing.md,
      backgroundColor: colors.surface,
      color: colors.text,
    },
    list: { padding: spacing.lg, paddingTop: 0, gap: spacing.md },
    row: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
    },
    rowHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    name: { fontSize: 15, fontWeight: '700', color: colors.text },
    rolePill: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
      backgroundColor: colors.background,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: radius.full,
    },
    email: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    statusRow: { marginTop: spacing.sm },
    statusActive: { fontSize: 12, fontWeight: '600', color: colors.success },
    statusSuspended: { fontSize: 12, fontWeight: '600', color: colors.error },
    actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    actionButton: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
    },
    suspendButton: { borderColor: colors.warning, backgroundColor: colors.background },
    suspendButtonText: { fontSize: 13, fontWeight: '600', color: colors.warning },
    deleteButton: { borderColor: colors.error, backgroundColor: colors.background },
    deleteButtonText: { fontSize: 13, fontWeight: '600', color: colors.error },
  });
