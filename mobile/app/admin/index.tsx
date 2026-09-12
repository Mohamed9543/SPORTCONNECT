import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { AdminStats } from '../../services/resourceService';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

const STAT_TILES: Array<{ key: keyof AdminStats['totals']; label: string; icon: string }> = [
  { key: 'users', label: 'Users', icon: '👤' },
  { key: 'clubs', label: 'Clubs', icon: '🏟️' },
  { key: 'facilities', label: 'Facilities', icon: '📍' },
  { key: 'activities', label: 'Activities', icon: '🏃' },
  { key: 'reservations', label: 'Reservations', icon: '📅' },
  { key: 'events', label: 'Events', icon: '🎉' },
  { key: 'revenue', label: 'Revenue (DT)', icon: '💰' },
];

const SECTIONS: Array<{ href: string; label: string; desc: string; icon: string }> = [
  { href: '/admin/analytics', label: 'Analytics', desc: 'DAU/MAU, retention, cancellation rate', icon: '📈' },
  { href: '/admin/users', label: 'Users', desc: 'Suspend or delete accounts', icon: '👤' },
  { href: '/admin/clubs', label: 'Clubs', desc: 'Moderate status and verification', icon: '🏟️' },
  { href: '/admin/facilities', label: 'Facilities', desc: 'Moderate status and verification', icon: '📍' },
  { href: '/admin/activities', label: 'Activities', desc: 'Remove inappropriate activities', icon: '🏃' },
  { href: '/admin/events', label: 'Events', desc: 'Remove inappropriate events', icon: '🎉' },
  { href: '/admin/groups', label: 'Groups', desc: 'Remove inappropriate groups', icon: '👥' },
  { href: '/admin/reviews', label: 'Reviews', desc: 'Remove inappropriate reviews', icon: '⭐' },
  { href: '/admin/reservations', label: 'Reservations', desc: 'View all platform bookings', icon: '📅' },
  { href: '/admin/reports', label: 'Reports', desc: 'User-submitted reports', icon: '🚩' },
  { href: '/admin/audit-logs', label: 'Audit Logs', desc: 'Every admin action, timestamped', icon: '📜' },
  { href: '/admin/settings', label: 'Settings', desc: 'Feature flags', icon: '⚙️' },
];

export default function AdminDashboardScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    adminService.stats().then(setStats);
  }, []);

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.grid}>
          {STAT_TILES.map((tile) => (
            <View key={tile.key} style={styles.tile}>
              <Text style={styles.tileIcon}>{tile.icon}</Text>
              <Text style={styles.tileValue}>{stats ? stats.totals[tile.key] : '—'}</Text>
              <Text style={styles.tileLabel}>{tile.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.linkList}>
          {SECTIONS.map((s) => (
            <Pressable key={s.href} style={styles.linkRow} onPress={() => router.push(s.href as any)}>
              <Text style={styles.linkIcon}>{s.icon}</Text>
              <View style={styles.linkText}>
                <Text style={styles.linkLabel}>{s.label}</Text>
                <Text style={styles.linkDesc}>{s.desc}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { padding: spacing.lg, gap: spacing.lg },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    tile: {
      width: '31%',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      alignItems: 'center',
      gap: 2,
    },
    tileIcon: { fontSize: 20 },
    tileValue: { fontSize: 18, fontWeight: '800', color: colors.text },
    tileLabel: { fontSize: 11, color: colors.textSecondary, textAlign: 'center' },
    linkList: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    linkIcon: { fontSize: 18 },
    linkText: { flex: 1 },
    linkLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
    linkDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 1 },
    chevron: { fontSize: 18, color: colors.textSecondary },
  });
