import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { MessageCircle, Bell, Settings, Wrench, Award, type LucideIcon } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const styles = getStyles(colors);
  if (!user) return null;

  const links =
    user.role === 'ADMIN' ? [...LINKS, { href: '/admin', label: t('admin.title.dashboard'), icon: Wrench }] : LINKS;

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerCard}>
          {user.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{user.firstName[0]}</Text>
            </View>
          )}
          <View style={styles.headerText}>
            <Text style={styles.name}>
              {user.firstName} {user.lastName}
            </Text>
            <Text style={styles.sports}>{user.favoriteSports.join(' • ') || 'No favorite sports yet'}</Text>
            <View style={styles.badgeRow}>
              <Text style={styles.pill}>{user.skillLevel}</Text>
              <IconText icon={Award} size={12} color={colors.text} containerStyle={styles.pillRow} style={styles.pillText}>
                {user.points ?? 0} pts
              </IconText>
            </View>
          </View>
        </View>

        <View style={styles.linkList}>
          {links.map((link) => (
            <Pressable key={link.href} style={styles.linkRow} onPress={() => router.push(link.href as any)}>
              <link.icon size={20} color={colors.primary} />
              <Text style={styles.linkLabel}>{link.label}</Text>
            </Pressable>
          ))}
        </View>

        <Button label="Log out" variant="secondary" onPress={logout} />
      </View>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { padding: spacing.lg, gap: spacing.lg },
    headerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    avatar: { width: 64, height: 64, borderRadius: 32 },
    avatarPlaceholder: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitial: { fontSize: 22, fontWeight: '700', color: colors.textSecondary },
    headerText: { flex: 1 },
    name: { fontSize: 18, fontWeight: '800', color: colors.text },
    sports: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    badgeRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
    pill: { fontSize: 12, backgroundColor: colors.background, color: colors.text, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
    linkList: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
    pillRow: { backgroundColor: colors.background, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
    pillText: { fontSize: 12, color: colors.text },
    linkLabel: { fontSize: 15, fontWeight: '500', color: colors.text },
  });
