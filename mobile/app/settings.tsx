import { View, Text, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocation } from '../contexts/LocationContext';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Button';
import { colors, spacing, radius } from '../constants/theme';

export default function SettingsScreen() {
  const { permission, requestLocation } = useLocation();
  const { logout } = useAuth();

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: 'Settings' }} />
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.label}>Location access</Text>
          <Text style={styles.value}>{permission === 'granted' ? 'Granted' : 'Not granted'}</Text>
          {permission !== 'granted' && (
            <Button label="Enable location" variant="secondary" onPress={requestLocation} style={{ marginTop: spacing.sm }} />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>App version</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>

        <Button label="Log out" variant="secondary" onPress={logout} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  label: { fontSize: 13, color: colors.textSecondary },
  value: { fontSize: 15, fontWeight: '600', color: colors.text, marginTop: 2 },
});
