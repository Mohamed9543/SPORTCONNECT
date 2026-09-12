import { useEffect, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService } from '../../services/resourceService';
import type { Club, Facility } from '../../types';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

// react-native-maps has no web target, so it only loads on iOS/Android.
let MapView: any = null;
let Marker: any = null;
// On web, Leaflet renders the map instead - it's a DOM-based library with no
// native dependency, so it works fine under react-native-web (the same
// engine the web app's own MapPage.tsx uses via react-leaflet).
let LeafletMapContainer: any = null;
let LeafletTileLayer: any = null;
let LeafletMarker: any = null;
let leafletDivIcon: ((opts: Record<string, unknown>) => unknown) | null = null;

if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
} else {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const reactLeaflet = require('react-leaflet');
  LeafletMapContainer = reactLeaflet.MapContainer;
  LeafletTileLayer = reactLeaflet.TileLayer;
  LeafletMarker = reactLeaflet.Marker;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  leafletDivIcon = require('leaflet').divIcon;

  if (typeof document !== 'undefined' && !document.getElementById('leaflet-css')) {
    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
  }
}

function makeWebIcon(emoji: string) {
  return leafletDivIcon!({
    html: `<div style="font-size:26px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))">${emoji}</div>`,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 28],
  });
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

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={styles.map}>
          <LeafletMapContainer center={[coords.lat, coords.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
            <LeafletTileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {clubs.map((c) => (
              <LeafletMarker
                key={c._id}
                position={[c.location.coordinates[1], c.location.coordinates[0]]}
                icon={makeWebIcon('🏟️')}
              />
            ))}
            {facilities.map((f) => (
              <LeafletMarker
                key={f._id}
                position={[f.location.coordinates[1], f.location.coordinates[0]]}
                icon={makeWebIcon('📍')}
              />
            ))}
          </LeafletMapContainer>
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
  });
