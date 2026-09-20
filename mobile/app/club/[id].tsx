import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Star, MapPin, Heart, Check } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clubsService, favoritesService } from '../../services/resourceService';
import type { Club, Favorite } from '../../types';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function ClubDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [club, setClub] = useState<Club | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    clubsService.get(id).then(setClub);
    favoritesService.list().then(setFavorites);
  }, [id]);

  if (!club) return null;

  const favorite = favorites.find((f) => f.targetType === 'Club' && f.targetId === id);

  async function toggleFavorite() {
    if (favorite) await favoritesService.remove(favorite._id);
    else await favoritesService.add('Club', id);
    favoritesService.list().then(setFavorites);
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: club.name }} />
      <ScrollView>
        <Image source={{ uri: club.coverImage }} style={styles.cover} />
        <View style={styles.body}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{club.name}</Text>
              <IconText icon={Star} size={13} color={colors.warning} fill={colors.warning} style={styles.meta} containerStyle={{ marginTop: 4 }}>
                {club.rating.toFixed(1)} · {club.reviewCount} reviews · {club.sports.join(', ')}
              </IconText>
              <IconText icon={MapPin} size={13} color={colors.textSecondary} style={styles.address} containerStyle={{ marginTop: 2 }}>
                {club.address}
              </IconText>
            </View>
            <Pressable onPress={toggleFavorite} style={styles.favButton}>
              <Heart size={18} color={favorite ? colors.error : colors.textSecondary} fill={favorite ? colors.error : 'none'} />
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{club.description}</Text>

          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenityRow}>
            {club.amenities.map((a) => (
              <IconText key={a} icon={Check} size={12} color={colors.primary} style={{ fontSize: 12, color: colors.text }} containerStyle={styles.amenity}>
                {a}
              </IconText>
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
    address: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    favButton: { padding: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
    description: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    amenityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    amenity: { backgroundColor: colors.background, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  });
