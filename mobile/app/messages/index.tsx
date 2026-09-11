import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, Image, StyleSheet } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { messagesService } from '../../services/resourceService';
import type { Conversation } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { EmptyState } from '../../components/EmptyState';
import { spacing } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function MessagesScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    messagesService.listConversations().then(setConversations);
  }, []);

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: 'Messages' }} />
      <FlatList
        data={conversations}
        keyExtractor={(c) => c._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No conversations yet" description="Message an organizer from an activity to get started." />}
        renderItem={({ item }) => {
          const other = item.participants.find((p) => p._id !== user?._id);
          return (
            <Pressable style={styles.row} onPress={() => router.push(`/messages/${item._id}`)}>
              {other?.avatar ? (
                <Image source={{ uri: other.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {other?.firstName} {other?.lastName}
                </Text>
                <Text style={styles.preview} numberOfLines={1}>
                  {item.lastMessage}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    list: { padding: spacing.lg },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    avatar: { width: 44, height: 44, borderRadius: 22 },
    avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.border },
    name: { fontWeight: '600', color: colors.text },
    preview: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  });
