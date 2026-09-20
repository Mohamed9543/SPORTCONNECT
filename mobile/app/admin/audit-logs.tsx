import { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adminService } from '../../services/resourceService';
import type { AuditLogItem } from '../../services/resourceService';
import { EmptyState } from '../../components/EmptyState';
import { spacing, radius } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { ScrollText } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminAuditLogsScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { t } = useLanguage();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  useEffect(() => {
    adminService.auditLogs({}).then((r) => setLogs(r.data));
  }, []);

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <FlatList
        data={logs}
        keyExtractor={(l) => l._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title={t('admin.auditLogs.emptyTitle')} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.actor}>
                {item.actor ? `${item.actor.firstName} ${item.actor.lastName}` : t('admin.common.deletedUser')}
              </Text>
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
            </View>
            <IconText icon={ScrollText} size={14} color={colors.text} style={styles.action} containerStyle={{ marginTop: spacing.xs }}>{item.action}</IconText>
            {item.targetType && (
              <View style={styles.pill}>
                <Text style={styles.pillText}>
                  {item.targetType}
                  {item.targetId ? ` · ${item.targetId}` : ''}
                </Text>
              </View>
            )}
            {item.metadata && Object.keys(item.metadata).length > 0 && (
              <Text style={styles.metadata}>{JSON.stringify(item.metadata)}</Text>
            )}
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
    actor: { fontWeight: '700', color: colors.text, fontSize: 14 },
    date: { fontSize: 11, color: colors.textSecondary },
    action: { fontSize: 13, color: colors.text },
    pill: {
      marginTop: spacing.xs,
      alignSelf: 'flex-start',
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    pillText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
    metadata: { marginTop: spacing.xs, fontSize: 11, color: colors.textSecondary },
  });
