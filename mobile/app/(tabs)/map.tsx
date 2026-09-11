import { useEffect, useState } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService } from '../../services/resourceService';
import type { Club, Facility } from '../../types';
import { spacing } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

// react-native-maps has no web target; the native map only renders on iOS/Android.
let MapView: any = null;
let Marker: any = null;
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
}

export default function MapScreen() {
  const { coords } = useLocation();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);

  useEffect(() => {
    const geo = { lat: coords.lat, lng: coords.lng, distance: 25, limit: 50 };
    clubsService.list(geo).then((r) => setClubs(r.data));
    facilitiesService.list(geo).then((r) => setFacilities(r.data));
  }, [coords]);

  if (Platform.OS === 'web' || !MapView) {
    return (
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={styles.webFallback}>
          <Text style={styles.webFallbackText}>
            🗺️ The interactive map uses native device maps and is available on iOS/Android builds.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <MapView
        style={styles.map}
        initialRegion={{ latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.1, longitudeDelta: 0.1 }}
      >
        {clubs.map((c) => (
          <Marker
            key={c._id}
            coordinate={{ latitude: c.location.coordinates[1], longitude: c.location.coordinates[0] }}
            title={c.name}
            description={c.sports[0]}
            pinColor={colors.primary}
          />
        ))}
        {facilities.map((f) => (
          <Marker
            key={f._id}
            coordinate={{ latitude: f.location.coordinates[1], longitude: f.location.coordinates[0] }}
            title={f.name}
            description={f.sport}
          />
        ))}
      </MapView>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    map: { flex: 1 },
    webFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
    webFallbackText: { textAlign: 'center', color: colors.textSecondary },
  });
