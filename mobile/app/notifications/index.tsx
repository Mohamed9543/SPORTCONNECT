import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { notificationsService } from '../../services/resourceService';
import type { NotificationItem } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  function load() {
    notificationsService.list().then(setNotifications);
  }

  useEffect(load, []);

  async function markRead(id: string) {
    await notificationsService.markRead(id);
    load();
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: 'Notifications' }} />
      <FlatList
        data={notifications}
        keyExtractor={(n) => n._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No notifications yet" />}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.row, !item.read && styles.rowUnread]}
            onPress={() => !item.read && markRead(item._id)}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    list: { padding: spacing.lg },
    row: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
    rowUnread: { backgroundColor: colors.primaryLight },
    title: { fontWeight: '700', color: colors.text },
    body: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  });
