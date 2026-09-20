import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { CalendarDays, Clock, MapPin, Users } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { eventsService } from '../../services/resourceService';
import type { EventItem } from '../../services/resourceService';
import { spacing, SPORT_ICONS } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [event, setEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    eventsService.get(id).then(setEvent);
  }, [id]);

  if (!event) return null;

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: event.title }} />
      <ScrollView>
        <Image source={{ uri: event.image }} style={styles.cover} />
        <View style={styles.body}>
          <Text style={styles.meta}>
            {SPORT_ICONS[event.sport]} {event.sport}
          </Text>
          <Text style={styles.title}>{event.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <CalendarDays size={13} color={colors.textSecondary} />
            <Text style={[styles.meta, { marginTop: 0 }]}>{event.date} ·</Text>
            <Clock size={13} color={colors.textSecondary} />
            <Text style={[styles.meta, { marginTop: 0 }]}>{event.startTime}</Text>
          </View>
          <IconText icon={MapPin} size={13} color={colors.textSecondary} style={styles.meta} containerStyle={{ marginTop: 2 }}>
            {event.address}
          </IconText>
          <IconText icon={Users} size={13} color={colors.textSecondary} style={styles.meta} containerStyle={{ marginTop: 2 }}>
            {event.participants.length}
            {event.maxParticipants ? ` / ${event.maxParticipants}` : ''} participants
          </IconText>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{event.description}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    cover: { width: '100%', height: 220, backgroundColor: colors.border },
    body: { padding: spacing.lg },
    title: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 4, marginBottom: spacing.xs },
    meta: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
    description: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  });
