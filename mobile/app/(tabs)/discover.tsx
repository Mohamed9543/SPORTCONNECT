import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService, activitiesService } from '../../services/resourceService';
import type { Club, Facility, Activity } from '../../types';
import { ClubCard } from '../../components/ClubCard';
import { FacilityCard } from '../../components/FacilityCard';
import { ActivityCard } from '../../components/ActivityCard';
import { EmptyState } from '../../components/EmptyState';
import { spacing, SPORTS } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

type Tab = 'clubs' | 'facilities' | 'activities';

export default function DiscoverScreen() {
  const { coords } = useLocation();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [query, setQuery] = useState('');
  const [sport, setSport] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('clubs');
  const [clubs, setClubs] = useState<Club[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const params = { lat: coords.lat, lng: coords.lng, distance: 50, search: query || undefined, sport: sport || undefined };
    const handle = setTimeout(() => {
      clubsService.list(params).then((r) => setClubs(r.data));
      facilitiesService.list(params).then((r) => setFacilities(r.data));
      activitiesService.list(params).then((r) => setActivities(r.data));
    }, 350);
    return () => clearTimeout(handle);
  }, [query, sport, coords]);

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder="Search clubs, fields, activities..."
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
        />
        <FlatList
          horizontal
          data={['All', ...SPORTS]}
          keyExtractor={(s) => s}
          showsHorizontalScrollIndicator={false}
          style={styles.sportFilterList}
          renderItem={({ item }) => {
            const active = item === 'All' ? sport === null : sport === item;
            return (
              <Pressable
                style={[styles.sportPill, active && styles.sportPillActive]}
                onPress={() => setSport(item === 'All' ? null : item)}
              >
                <Text style={active ? styles.sportPillTextActive : styles.sportPillText}>{item}</Text>
              </Pressable>
            );
          }}
        />
        <View style={styles.tabs}>
          {(['clubs', 'facilities', 'activities'] as Tab[]).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={styles.tabButton}>
              <Text style={tab === t ? styles.tabActive : styles.tabInactive}>{t}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {tab === 'clubs' && (
        <FlatList
          data={clubs}
          keyExtractor={(c) => c._id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.column}
          ListEmptyComponent={<EmptyState title="No clubs found" description="Try another sport or location." />}
          renderItem={({ item }) => <ClubCard club={item} />}
        />
      )}
      {tab === 'facilities' && (
        <FlatList
          data={facilities}
          keyExtractor={(f) => f._id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.column}
          ListEmptyComponent={<EmptyState title="No facilities found" />}
          renderItem={({ item }) => <FacilityCard facility={item} />}
        />
      )}
      {tab === 'activities' && (
        <FlatList
          data={activities}
          keyExtractor={(a) => a._id}
          contentContainerStyle={styles.grid}
          ListEmptyComponent={<EmptyState title="No activities found" />}
          renderItem={({ item }) => <ActivityCard activity={item} />}
        />
      )}
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    header: { padding: spacing.lg, paddingBottom: 0 },
    search: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: spacing.md,
      backgroundColor: colors.surface,
      marginBottom: spacing.sm,
      color: colors.text,
    },
    sportFilterList: { marginBottom: spacing.sm },
    sportPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.background, marginRight: 8 },
    sportPillActive: { backgroundColor: colors.primary },
    sportPillText: { fontSize: 13, color: colors.text },
    sportPillTextActive: { fontSize: 13, color: '#fff', fontWeight: '600' },
    tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: spacing.sm },
    tabButton: { marginRight: spacing.lg, paddingBottom: spacing.sm },
    tabActive: { color: colors.primary, fontWeight: '700', textTransform: 'capitalize' },
    tabInactive: { color: colors.textSecondary, textTransform: 'capitalize' },
    grid: { padding: spacing.lg, paddingTop: 0 },
    // ClubCard/FacilityCard have a fixed width (sized for the horizontal
    // lists on the Home screen) and already carry their own marginRight for
    // spacing. `justifyContent: 'space-between'` here would stretch those
    // two fixed-width cards to the far edges of the row - fine on a narrow
    // phone screen, but on a wide web/tablet viewport it leaves a huge empty
    // gap between them. Left-aligning keeps the cards adjacent regardless of
    // row width.
    column: { justifyContent: 'flex-start' },
  });
