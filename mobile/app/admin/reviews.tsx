import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { Review } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

export default function AdminReviewsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [reviews, setReviews] = useState<Review[]>([]);

  function load() {
    adminService.reviews({}).then((r) => setReviews(r.data));
  }

  useEffect(load, []);

  function confirmDelete(review: Review) {
    Alert.alert('Delete this review?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await adminService.deleteReview(review._id);
          setReviews((prev) => prev.filter((r) => r._id !== review._id));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <FlatList
        data={reviews}
        keyExtractor={(r) => r._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No reviews yet" />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.author}>
                {item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Deleted user'}
              </Text>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{item.targetType}</Text>
              </View>
            </View>
            <Text style={styles.rating}>{'⭐'.repeat(Math.max(1, Math.round(item.rating)))} {item.rating}</Text>
            <Text style={styles.comment} numberOfLines={2}>
              {item.comment}
            </Text>
            <Pressable style={styles.deleteButton} onPress={() => confirmDelete(item)}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    list: { padding: spacing.lg },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.md,
      marginBottom: spacing.sm,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    author: { fontWeight: '700', color: colors.text, fontSize: 15 },
    pill: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    pillText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
    rating: { marginTop: spacing.xs, fontSize: 13, color: colors.text },
    comment: { marginTop: spacing.xs, fontSize: 13, color: colors.textSecondary },
    deleteButton: { marginTop: spacing.sm, alignSelf: 'flex-start' },
    deleteText: { color: colors.error, fontWeight: '700', fontSize: 13 },
  });
