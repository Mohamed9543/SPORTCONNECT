import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../constants/theme';

function TabIcon({ icon }: { icon: string }) {
  return <Text style={{ fontSize: 20 }}>{icon}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: () => <TabIcon icon="🏠" /> }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover', tabBarIcon: () => <TabIcon icon="🔎" /> }} />
      <Tabs.Screen name="map" options={{ title: 'Map', tabBarIcon: () => <TabIcon icon="🗺️" /> }} />
      <Tabs.Screen name="activities" options={{ title: 'Activities', tabBarIcon: () => <TabIcon icon="🏃" /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: () => <TabIcon icon="👤" /> }} />
    </Tabs>
  );
}
