import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Users, CalendarDays } from 'lucide-react-native';
import type { Activity } from '../types';
import { radius, spacing, SPORT_ICONS } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export function ActivityCard({ activity }: { activity: Activity }) {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/activity/${activity._id}`)}>
      <Image source={{ uri: activity.image }} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.meta}>
          {SPORT_ICONS[activity.sport]} {activity.skillLevel}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {activity.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Users size={12} color={colors.textSecondary} />
          <Text style={styles.meta}>
            {activity.participants.length} / {activity.maxParticipants} ·
          </Text>
          <CalendarDays size={12} color={colors.textSecondary} />
          <Text style={styles.meta}>{activity.date}</Text>
        </View>
        {activity.status === 'FULL' && <Text style={styles.full}>FULL</Text>}
      </View>
    </Pressable>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      marginBottom: spacing.md,
    },
    image: { width: '100%', height: 130, backgroundColor: colors.border },
    body: { padding: spacing.md },
    title: { fontWeight: '700', fontSize: 16, color: colors.text, marginVertical: 2 },
    meta: { fontSize: 12, color: colors.textSecondary },
    full: { marginTop: spacing.xs, alignSelf: 'flex-start', backgroundColor: colors.text, color: '#fff', fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full },
  });
