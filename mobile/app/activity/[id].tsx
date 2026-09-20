import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Star } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { activitiesService } from '../../services/resourceService';
import type { Activity } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { spacing, SPORT_ICONS } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { getApiErrorMessage } from '../../services/api';

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function load() {
    activitiesService.get(id).then(setActivity);
  }

  useEffect(load, [id]);

  if (!activity) return null;

  const isParticipant = activity.participants.includes(user?._id || '');
  const isFull = activity.participants.length >= activity.maxParticipants;
  const organizer = typeof activity.organizer === 'string' ? null : activity.organizer;

  async function handleJoin() {
    setBusy(true);
    setError('');
    try {
      setActivity(await activitiesService.join(id));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    setBusy(true);
    setError('');
    try {
      setActivity(await activitiesService.leave(id));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: activity.title }} />
      <ScrollView>
        <Image source={{ uri: activity.image }} style={styles.cover} />
        <View style={styles.body}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={styles.meta}>
              {SPORT_ICONS[activity.sport]} {activity.sport} ·
            </Text>
            <Star size={13} color={colors.textSecondary} />
            <Text style={styles.meta}>{activity.skillLevel}</Text>
          </View>
          <Text style={styles.title}>{activity.title}</Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{activity.date}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Time</Text>
              <Text style={styles.infoValue}>{activity.startTime}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Players</Text>
              <Text style={styles.infoValue}>
                {activity.participants.length} / {activity.maxParticipants}
              </Text>
            </View>
          </View>

          {organizer && (
            <>
              <Text style={styles.sectionTitle}>Organizer</Text>
              <Text style={styles.description}>
                {organizer.firstName} {organizer.lastName}
              </Text>
            </>
          )}

          {activity.description ? (
            <>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{activity.description}</Text>
            </>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={{ marginTop: spacing.lg }}>
            {isParticipant ? (
              <Button label="Leave activity" variant="secondary" onPress={handleLeave} loading={busy} />
            ) : isFull ? (
              <Button label="Activity full" disabled />
            ) : (
              <Button label="Join activity" onPress={handleJoin} loading={busy} />
            )}
          </View>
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
    meta: { fontSize: 13, color: colors.textSecondary },
    title: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 4 },
    infoGrid: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, marginTop: spacing.lg },
    infoItem: {},
    infoLabel: { fontSize: 11, color: colors.textSecondary },
    infoValue: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 2 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
    description: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    error: { color: colors.error, marginTop: spacing.md, fontSize: 13 },
  });
