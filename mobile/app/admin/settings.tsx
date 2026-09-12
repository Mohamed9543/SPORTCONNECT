import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { FeatureFlagItem } from '../../services/resourceService';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminSettingsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [flags, setFlags] = useState<FeatureFlagItem[]>([]);

  function load() {
    adminService.featureFlags().then(setFlags);
  }

  useEffect(load, []);

  async function toggle(key: string, enabled: boolean) {
    setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, enabled } : f)));
    try {
      await adminService.setFeatureFlag(key, enabled);
    } catch {
      load();
    }
  }

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>{t('admin.settings.subtitle')}</Text>
        <View style={styles.list}>
          {flags.map((f) => (
            <View key={f.key} style={styles.row}>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{f.key}</Text>
                {f.description ? <Text style={styles.rowDesc}>{f.description}</Text> : null}
              </View>
              <Switch
                value={f.enabled}
                onValueChange={(v) => toggle(f.key, v)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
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
    subtitle: { fontSize: 13, color: colors.textSecondary },
    list: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rowText: { flex: 1 },
    rowTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
    rowDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  });
