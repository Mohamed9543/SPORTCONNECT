import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminLayout() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const router = useRouter();

  // Client-side gate for navigation convenience only - every admin endpoint
  // this section calls is independently protected by requireRole('ADMIN',
  // 'MODERATOR') on the backend, so a non-admin can never read or mutate
  // anything even if they reached these screens directly.
  useEffect(() => {
    if (!loading && user && user.role !== 'ADMIN') {
      router.replace('/(tabs)');
    }
  }, [user, loading]);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: t('admin.title.dashboard') }} />
      <Stack.Screen name="analytics" options={{ title: t('admin.title.analytics') }} />
      <Stack.Screen name="users" options={{ title: t('admin.title.users') }} />
      <Stack.Screen name="clubs" options={{ title: t('admin.title.clubs') }} />
      <Stack.Screen name="facilities" options={{ title: t('admin.title.facilities') }} />
      <Stack.Screen name="activities" options={{ title: t('admin.title.activities') }} />
      <Stack.Screen name="events" options={{ title: t('admin.title.events') }} />
      <Stack.Screen name="groups" options={{ title: t('admin.title.groups') }} />
      <Stack.Screen name="reviews" options={{ title: t('admin.title.reviews') }} />
      <Stack.Screen name="reservations" options={{ title: t('admin.title.reservations') }} />
      <Stack.Screen name="reports" options={{ title: t('admin.title.reports') }} />
      <Stack.Screen name="audit-logs" options={{ title: t('admin.title.auditLogs') }} />
      <Stack.Screen name="settings" options={{ title: t('admin.title.settings') }} />
    </Stack>
  );
}
