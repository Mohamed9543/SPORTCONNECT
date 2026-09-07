import { useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocation } from '../../contexts/LocationContext';
import { activitiesService } from '../../services/resourceService';
import type { Activity } from '../../types';
import { ActivityCard } from '../../components/ActivityCard';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing } from '../../constants/theme';

export default function ActivitiesScreen() {
  const { coords } = useLocation();
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    activitiesService.list({ lat: coords.lat, lng: coords.lng, distance: 50 }).then((r) => setActivities(r.data));
  }, [coords]);

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <FlatList
        data={activities}
        keyExtractor={(a) => a._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No activities found" description="Check back soon or explore another sport." />}
        renderItem={({ item }) => <ActivityCard activity={item} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg },
});
