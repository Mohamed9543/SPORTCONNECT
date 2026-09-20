import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Pressable, FlatList } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Star, Heart } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { facilitiesService, favoritesService, reservationsService } from '../../services/resourceService';
import type { Facility, Slot, Favorite } from '../../types';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { getApiErrorMessage } from '../../services/api';

function nextDays(count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export default function FacilityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [facility, setFacility] = useState<Facility | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [date, setDate] = useState(nextDays(1)[0]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [message, setMessage] = useState('');
  const [booking, setBooking] = useState<string | null>(null);

  useEffect(() => {
    facilitiesService.get(id).then(setFacility);
    favoritesService.list().then(setFavorites);
  }, [id]);

  useEffect(() => {
    facilitiesService.slots(id, date).then(setSlots);
  }, [id, date]);

  if (!facility) return null;

  const favorite = favorites.find((f) => f.targetType === 'Facility' && f.targetId === id);

  async function toggleFavorite() {
    if (favorite) await favoritesService.remove(favorite._id);
    else await favoritesService.add('Facility', id);
    favoritesService.list().then(setFavorites);
  }

  async function bookSlot(slotId: string) {
    setBooking(slotId);
    setMessage('');
    try {
      await reservationsService.create(id, slotId);
      setMessage('Booking confirmed! Check My Bookings.');
      facilitiesService.slots(id, date).then(setSlots);
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    } finally {
      setBooking(null);
    }
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: facility.name }} />
      <ScrollView>
        <Image source={{ uri: facility.photos[0] }} style={styles.cover} />
        <View style={styles.body}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{facility.name}</Text>
              <IconText icon={Star} size={13} color={colors.warning} fill={colors.warning} style={styles.meta} containerStyle={{ marginTop: 4 }}>
                {facility.rating.toFixed(1)} · {facility.sport}
              </IconText>
              <Text style={styles.price}>{facility.pricePerHour} DT/hour</Text>
            </View>
            <Pressable onPress={toggleFavorite} style={styles.favButton}>
              <Heart size={18} color={favorite ? colors.error : colors.textSecondary} fill={favorite ? colors.error : 'none'} />
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{facility.description}</Text>

          <Text style={styles.sectionTitle}>Available slots</Text>
          <FlatList
            horizontal
            data={nextDays(7)}
            keyExtractor={(d) => d}
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: spacing.md }}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.dayChip, item === date && styles.dayChipActive]}
                onPress={() => setDate(item)}
              >
                <Text style={item === date ? styles.dayTextActive : styles.dayText}>
                  {new Date(item).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}
                </Text>
              </Pressable>
            )}
          />

          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.slotGrid}>
            {slots.map((s) => (
              <Pressable
                key={s._id}
                disabled={s.status !== 'AVAILABLE' || booking === s._id}
                onPress={() => bookSlot(s._id)}
                style={[styles.slot, s.status !== 'AVAILABLE' && styles.slotDisabled]}
              >
                <Text style={s.status === 'AVAILABLE' ? styles.slotTextAvailable : styles.slotTextDisabled}>
                  {s.startTime}
                </Text>
              </Pressable>
            ))}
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
    headerRow: { flexDirection: 'row', alignItems: 'flex-start' },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    meta: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
    price: { fontSize: 14, color: colors.primary, fontWeight: '700', marginTop: 4 },
    favButton: { padding: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
    description: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    dayChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.background, marginRight: 8 },
    dayChipActive: { backgroundColor: colors.primary },
    dayText: { fontSize: 12, color: colors.text },
    dayTextActive: { fontSize: 12, color: '#fff', fontWeight: '700' },
    message: { color: colors.primary, fontWeight: '600', marginBottom: spacing.sm },
    slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    slot: { width: '22%', paddingVertical: 10, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center' },
    slotDisabled: { backgroundColor: colors.background },
    slotTextAvailable: { color: colors.primaryDark, fontWeight: '600', fontSize: 13 },
    slotTextDisabled: { color: colors.textSecondary, fontSize: 13, textDecorationLine: 'line-through' },
  });
