import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { Club } from '../types';
import { radius, spacing } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export function ClubCard({ club }: { club: Club }) {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/club/${club._id}`)}>
      <Image source={{ uri: club.coverImage }} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {club.name}
        </Text>
        <View style={styles.row}>
          <Text style={styles.rating}>⭐ {club.rating > 0 ? club.rating.toFixed(1) : 'New'}</Text>
          <Text style={styles.sport}>{club.sports[0]}</Text>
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
    sport: { fontSize: 12, color: colors.textSecondary },
  });
