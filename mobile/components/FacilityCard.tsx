import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { Facility } from '../types';
import { radius, spacing } from '../constants/theme';
import { SPORT_ICONS } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Star } from 'lucide-react-native';
import { IconText } from './IconText';

export function FacilityCard({ facility }: { facility: Facility }) {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/facility/${facility._id}`)}>
      <Image source={{ uri: facility.photos[0] }} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {SPORT_ICONS[facility.sport]} {facility.name}
        </Text>
        <View style={styles.row}>
          <IconText icon={Star} size={12} color={colors.warning} fill={colors.warning} style={styles.rating}>{facility.rating > 0 ? facility.rating.toFixed(1) : 'New'}</IconText>
          <Text style={styles.price}>{facility.pricePerHour} DT/h</Text>
        </View>
      </View>
    </Pressable>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      width: 180,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      marginRight: spacing.md,
      marginBottom: spacing.md,
    },
    image: { width: '100%', height: 100, backgroundColor: colors.border },
    body: { padding: spacing.sm },
    name: { fontWeight: '600', color: colors.text, fontSize: 14 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
    rating: { fontSize: 12, color: colors.text },
    price: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  });
