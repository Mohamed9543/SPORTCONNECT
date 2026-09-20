import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { Review } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { Star } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminReviewsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);

  function load() {
    adminService.reviews({}).then((r) => setReviews(r.data));
  }

  useEffect(load, []);

  function confirmDelete(review: Review) {
    Alert.alert(t('admin.reviews.confirmDeleteTitle'), t('admin.common.cannotBeUndone'), [
      { text: t('common_cancel'), style: 'cancel' },
      {
        text: t('common_delete'),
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
        ListEmptyComponent={<EmptyState title={t('admin.reviews.emptyTitle')} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.author}>
                {item.user ? `${item.user.firstName} ${item.user.lastName}` : t('admin.common.deletedUser')}
              </Text>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{item.targetType}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: spacing.xs }}>
              {Array.from({ length: Math.max(1, Math.round(item.rating)) }).map((_, i) => (
                <Star key={i} size={13} color={colors.warning} fill={colors.warning} />
              ))}
              <Text style={[styles.rating, { marginTop: 0, marginLeft: 4 }]}>{item.rating}</Text>
            </View>
            <Text style={styles.comment} numberOfLines={2}>
              {item.comment}
            </Text>
            <Pressable style={styles.deleteButton} onPress={() => confirmDelete(item)}>
              <Text style={styles.deleteText}>{t('common_delete')}</Text>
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
