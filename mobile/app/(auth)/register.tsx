import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { PasswordInput } from '../../components/PasswordInput';
import { Button } from '../../components/Button';
import { getApiErrorMessage } from '../../services/api';
import { colors, spacing } from '../../constants/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    city: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit() {
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>⚡ SportConnect</Text>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Find. Play. Connect.</Text>

        <View style={styles.row}>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>First name</Text>
            <TextInput style={styles.input} value={form.firstName} onChangeText={(v) => update('firstName', v)} />
          </View>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>Last name</Text>
            <TextInput style={styles.input} value={form.lastName} onChangeText={(v) => update('lastName', v)} />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            value={form.email}
            onChangeText={(v) => update('email', v)}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} value={form.city} onChangeText={(v) => update('city', v)} />
        </View>

        <View style={styles.field}>
          <PasswordInput label="Password" value={form.password} onChangeText={(v) => update('password', v)} />
        </View>
        <View style={styles.field}>
          <PasswordInput
            label="Confirm password"
            value={form.confirmPassword}
            onChangeText={(v) => update('confirmPassword', v)}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button label={loading ? 'Creating account...' : 'Create account'} onPress={handleSubmit} loading={loading} />

        <Link href="/(auth)/login" style={styles.link}>
          <Text>
            Already have an account? <Text style={styles.linkStrong}>Log in</Text>
          </Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.xl, paddingTop: 60, flexGrow: 1 },
  logo: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 4, marginBottom: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  field: { marginBottom: spacing.md },
  label: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    backgroundColor: colors.surface,
  },
  error: { color: colors.error, marginBottom: spacing.md, fontSize: 13 },
  link: { marginTop: spacing.lg, alignSelf: 'center' },
  linkStrong: { color: colors.primary, fontWeight: '700' },
});
