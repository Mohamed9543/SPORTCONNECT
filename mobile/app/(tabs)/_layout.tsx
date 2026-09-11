import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

function TabIcon({ icon }: { icon: string }) {
  return <Text style={{ fontSize: 20 }}>{icon}</Text>;
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tab_home'), tabBarIcon: () => <TabIcon icon="🏠" /> }} />
      <Tabs.Screen name="discover" options={{ title: t('tab_discover'), tabBarIcon: () => <TabIcon icon="🔎" /> }} />
      <Tabs.Screen name="map" options={{ title: t('tab_map'), tabBarIcon: () => <TabIcon icon="🗺️" /> }} />
      <Tabs.Screen name="activities" options={{ title: t('tab_activities'), tabBarIcon: () => <TabIcon icon="🏃" /> }} />
      <Tabs.Screen name="profile" options={{ title: t('tab_profile'), tabBarIcon: () => <TabIcon icon="👤" /> }} />
    </Tabs>
  );
}
