import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { AdminStats } from '../../services/resourceService';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { User, Building2, MapPin, CalendarDays, Activity, PartyPopper, Wallet, TrendingUp, Users, Star, Flag, ScrollText, Settings, type LucideIcon } from 'lucide-react-native';
import { useLanguage } from '../../contexts/LanguageContext';

const STAT_TILE_KEYS: Array<{ key: keyof AdminStats['totals']; labelKey: string; icon: LucideIcon }> = [
  { key: 'users', labelKey: 'admin.title.users', icon: User },
  { key: 'clubs', labelKey: 'admin.title.clubs', icon: Building2 },
  { key: 'facilities', labelKey: 'admin.title.facilities', icon: MapPin },
  { key: 'activities', labelKey: 'admin.title.activities', icon: Activity },
  { key: 'reservations', labelKey: 'admin.title.reservations', icon: CalendarDays },
  { key: 'events', labelKey: 'admin.title.events', icon: PartyPopper },
  { key: 'revenue', labelKey: 'admin.stats.revenue', icon: Wallet },
];

const SECTION_KEYS: Array<{ href: string; labelKey: string; descKey: string; icon: LucideIcon }> = [
  { href: '/admin/analytics', labelKey: 'admin.title.analytics', descKey: 'admin.section.analyticsDesc', icon: TrendingUp },
  { href: '/admin/users', labelKey: 'admin.title.users', descKey: 'admin.section.usersDesc', icon: User },
  { href: '/admin/clubs', labelKey: 'admin.title.clubs', descKey: 'admin.section.moderateDesc', icon: Building2 },
  { href: '/admin/facilities', labelKey: 'admin.title.facilities', descKey: 'admin.section.moderateDesc', icon: MapPin },
  { href: '/admin/activities', labelKey: 'admin.title.activities', descKey: 'admin.section.activitiesDesc', icon: Activity },
  { href: '/admin/events', labelKey: 'admin.title.events', descKey: 'admin.section.eventsDesc', icon: PartyPopper },
  { href: '/admin/groups', labelKey: 'admin.title.groups', descKey: 'admin.section.groupsDesc', icon: Users },
  { href: '/admin/reviews', labelKey: 'admin.title.reviews', descKey: 'admin.section.reviewsDesc', icon: Star },
  { href: '/admin/reservations', labelKey: 'admin.title.reservations', descKey: 'admin.section.reservationsDesc', icon: CalendarDays },
  { href: '/admin/reports', labelKey: 'admin.title.reports', descKey: 'admin.section.reportsDesc', icon: Flag },
  { href: '/admin/audit-logs', labelKey: 'admin.title.auditLogs', descKey: 'admin.section.auditLogsDesc', icon: ScrollText },
  { href: '/admin/settings', labelKey: 'admin.title.settings', descKey: 'admin.section.settingsDesc', icon: Settings },
];

export default function AdminDashboardScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    adminService.stats().then(setStats);
  }, []);

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.grid}>
          {STAT_TILE_KEYS.map((tile) => (
            <View key={tile.key} style={styles.tile}>
              <tile.icon size={20} color={colors.primary} />
              <Text style={styles.tileValue}>{stats ? stats.totals[tile.key] : '—'}</Text>
              <Text style={styles.tileLabel}>{t(tile.labelKey)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.linkList}>
          {SECTION_KEYS.map((s) => (
            <Pressable key={s.href} style={styles.linkRow} onPress={() => router.push(s.href as any)}>
              <s.icon size={20} color={colors.primary} />
              <View style={styles.linkText}>
                <Text style={styles.linkLabel}>{t(s.labelKey)}</Text>
                <Text style={styles.linkDesc}>{t(s.descKey)}</Text>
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
