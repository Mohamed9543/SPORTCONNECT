import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { Zap } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { PasswordInput } from '../../components/PasswordInput';
import { Button } from '../../components/Button';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { getApiErrorMessage } from '../../services/api';
import { spacing } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const styles = getStyles(colors);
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
        <IconText icon={Zap} size={20} gap={6} color={colors.primary} containerStyle={{ marginBottom: spacing.lg }} style={[styles.logo, { marginBottom: 0 }]}>
          SportConnect
        </IconText>
        <Text style={styles.title}>{t('auth_register_title')}</Text>
        <Text style={styles.subtitle}>{t('auth_register_subtitle')}</Text>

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
          <Text style={styles.label}>{t('auth_email')}</Text>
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
          <PasswordInput label={t('auth_password')} value={form.password} onChangeText={(v) => update('password', v)} />
        </View>
        <View style={styles.field}>
          <PasswordInput
            label="Confirm password"
            value={form.confirmPassword}
            onChangeText={(v) => update('confirmPassword', v)}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button label={loading ? t('auth_creating_account') : t('auth_create_account')} onPress={handleSubmit} loading={loading} />

        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.textSecondary }]}>{t('auth_or')}</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>
        <GoogleSignInButton />

        <Link href="/(auth)/login" style={styles.link}>
          <Text>
            {t('auth_already_have_account')} <Text style={styles.linkStrong}>{t('auth_log_in')}</Text>
          </Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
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
      color: colors.text,
    },
    error: { color: colors.error, marginBottom: spacing.md, fontSize: 13 },
    divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.lg },
    dividerLine: { flex: 1, height: 1 },
    dividerText: { fontSize: 12 },
    link: { marginTop: spacing.lg, alignSelf: 'center' },
    linkStrong: { color: colors.primary, fontWeight: '700' },
  });
