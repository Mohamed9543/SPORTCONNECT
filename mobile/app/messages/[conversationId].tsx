import { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { messagesService } from '../../services/resourceService';
import type { Message } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { colors, spacing, radius } from '../../constants/theme';

export default function ConversationScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');

  function load() {
    messagesService.listMessages(conversationId).then(setMessages);
  }

  useEffect(load, [conversationId]);

  async function send() {
    if (!text.trim()) return;
    const message = await messagesService.sendMessage(conversationId, text.trim());
    setMessages((prev) => [...prev, message]);
    setText('');
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: 'Conversation' }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <FlatList
          data={messages}
          keyExtractor={(m) => m._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.sender === user?._id ? styles.bubbleMine : styles.bubbleTheirs]}>
              <Text style={item.sender === user?._id ? styles.bubbleTextMine : styles.bubbleTextTheirs}>
                {item.text}
              </Text>
            </View>
          )}
        />
        <View style={styles.inputRow}>
          <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Type a message..." />
          <Pressable style={styles.sendButton} onPress={send}>
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg, gap: 8 },
  bubble: { maxWidth: '75%', padding: spacing.sm, borderRadius: radius.lg, marginBottom: 4 },
  bubbleMine: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  bubbleTheirs: { alignSelf: 'flex-start', backgroundColor: '#f1f5f9' },
  bubbleTextMine: { color: '#fff' },
  bubbleTextTheirs: { color: colors.text },
  inputRow: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, backgroundColor: colors.surface },
  sendButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, justifyContent: 'center', borderRadius: radius.md },
  sendText: { color: '#fff', fontWeight: '700' },
});
