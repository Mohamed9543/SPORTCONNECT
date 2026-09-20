import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocation } from '../contexts/LocationContext';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import type { ThemeMode } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LOCALE_LABELS } from '../i18n/translations';
import type { Locale } from '../i18n/translations';
import { Button } from '../components/Button';
import { Check } from 'lucide-react-native';
import { spacing, radius } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';

const THEME_MODES: ThemeMode[] = ['light', 'dark', 'system'];
const LOCALES: Locale[] = ['fr', 'en', 'ar', 'tn'];

export default function SettingsScreen() {
  const { permission, requestLocation } = useLocation();
  const { logout } = useAuth();
  const { mode, setMode, colors } = useTheme();
  const { locale, setLocale, t } = useLanguage();
  const styles = getStyles(colors);

  const modeLabel: Record<ThemeMode, string> = {
    light: t('settings_light'),
    dark: t('settings_dark'),
    system: t('settings_system'),
  };

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: t('settings_title') }} />
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.label}>{t('settings_location')}</Text>
          <Text style={styles.value}>
            {permission === 'granted' ? t('settings_location_granted') : t('settings_location_not_granted')}
          </Text>
          {permission !== 'granted' && (
            <Button label={t('settings_enable_location')} variant="secondary" onPress={requestLocation} style={{ marginTop: spacing.sm }} />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>{t('settings_appearance')}</Text>
          <View style={styles.pillRow}>
            {THEME_MODES.map((m) => {
              const active = mode === m;
              return (
                <TouchableOpacity
                  key={m}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => setMode(m)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={active ? styles.pillTextActive : styles.pillText}>{modeLabel[m]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>{t('settings_language')}</Text>
          <View style={styles.languageList}>
            {LOCALES.map((l) => {
              const selected = locale === l;
              return (
                <TouchableOpacity
                  key={l}
                  style={styles.languageRow}
                  onPress={() => setLocale(l)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={styles.languageLabel}>{LOCALE_LABELS[l]}</Text>
                  {selected && <Check size={18} color={colors.primary} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>{t('settings_app_version')}</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>

        <Button label={t('settings_logout')} variant="secondary" onPress={logout} />
      </View>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { padding: spacing.lg, gap: spacing.md },
    card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
    label: { fontSize: 13, color: colors.textSecondary },
    value: { fontSize: 15, fontWeight: '600', color: colors.text, marginTop: 2 },
    pillRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    pill: {
      flex: 1,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      alignItems: 'center',
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    pillText: { fontSize: 13, color: colors.text, fontWeight: '500' },
    pillTextActive: { fontSize: 13, color: '#fff', fontWeight: '700' },
    languageList: { marginTop: spacing.sm },
    languageRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    languageLabel: { fontSize: 15, color: colors.text },
    checkmark: { fontSize: 15, color: colors.primary, fontWeight: '700' },
  });
