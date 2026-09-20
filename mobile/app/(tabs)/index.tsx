import { useEffect, useState } from 'react';
import { View, Text, ScrollView, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Search } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService, activitiesService, recommendationsService } from '../../services/resourceService';
import type { Club, Facility, Activity } from '../../types';
import { ClubCard } from '../../components/ClubCard';
import { FacilityCard } from '../../components/FacilityCard';
import { spacing, SPORT_ICONS } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function HomeScreen() {
  const { user } = useAuth();
  const { coords } = useLocation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [recommendations, setRecommendations] = useState<Array<{ activity: Activity; matchPercent: number }>>([]);

  useEffect(() => {
    const geo = { lat: coords.lat, lng: coords.lng, distance: 25, limit: 6 };
    clubsService.list(geo).then((r) => setClubs(r.data));
    facilitiesService.list(geo).then((r) => setFacilities(r.data));
    recommendationsService.list({ lat: coords.lat, lng: coords.lng }).then(setRecommendations).catch(() => undefined);
  }, [coords]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.greeting}>
          {greeting}, {user?.firstName} 👋
        </Text>
        <Text style={styles.subtitle}>Ready to play?</Text>

        <Pressable style={styles.search} onPress={() => router.push('/(tabs)/discover')}>
          <IconText icon={Search} size={16} gap={8} color={colors.textSecondary} style={styles.searchText}>
            Search sports, clubs, activities...
          </IconText>
        </Pressable>

        <Text style={styles.sectionTitle}>Popular sports</Text>
        <FlatList
          horizontal
          data={Object.entries(SPORT_ICONS)}
          keyExtractor={([name]) => name}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item: [name, icon] }) => (
            <Pressable style={styles.sportChip}>
              <Text style={{ fontSize: 22 }}>{icon}</Text>
              <Text style={styles.sportLabel}>{name}</Text>
            </Pressable>
          )}
        />

        {recommendations.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recommended for you</Text>
            {recommendations.slice(0, 3).map((r) => (
              <Pressable
                key={r.activity._id}
                style={styles.recommendationCard}
                onPress={() => router.push(`/activity/${r.activity._id}`)}
              >
                <Text style={styles.recTitle}>{r.activity.title}</Text>
                <Text style={styles.recMatch}>{r.matchPercent}% match</Text>
              </Pressable>
            ))}
          </>
        )}

        <Text style={styles.sectionTitle}>Near you</Text>
        <FlatList
          horizontal
          data={clubs}
          keyExtractor={(c) => c._id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => <ClubCard club={item} />}
        />

        <Text style={styles.sectionTitle}>Nearby facilities</Text>
        <FlatList
          horizontal
          data={facilities}
          keyExtractor={(f) => f._id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => <FacilityCard facility={item} />}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { padding: spacing.lg, paddingBottom: spacing.xxl },
    greeting: { fontSize: 22, fontWeight: '800', color: colors.text },
    subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
    search: {
      marginTop: spacing.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: spacing.md,
    },
    searchText: { color: colors.textSecondary },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm },
    sportChip: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 78,
      height: 78,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: spacing.sm,
    },
    sportLabel: { fontSize: 11, marginTop: 4, color: colors.text, textAlign: 'center' },
    recommendationCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: spacing.md,
      marginBottom: spacing.sm,
    },
    recTitle: { fontWeight: '600', color: colors.text },
    recMatch: { fontSize: 12, color: colors.primary, marginTop: 2, fontWeight: '600' },
  });
