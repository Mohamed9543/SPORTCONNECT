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

export default function LoginScreen() {
  const { login } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const styles = getStyles(colors);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <IconText icon={Zap} size={20} gap={6} color={colors.primary} containerStyle={{ marginBottom: spacing.xl }} style={[styles.logo, { marginBottom: 0 }]}>
          SportConnect
        </IconText>
        <Text style={styles.title}>{t('auth_welcome_back')}</Text>
        <Text style={styles.subtitle}>{t('auth_login_subtitle')}</Text>

        <View style={styles.field}>
          <Text style={styles.label}>{t('auth_email')}</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            accessibilityLabel={t('auth_email')}
          />
        </View>

        <View style={styles.field}>
          <PasswordInput label={t('auth_password')} value={password} onChangeText={setPassword} />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button label={loading ? t('auth_logging_in') : t('auth_login_button')} onPress={handleSubmit} loading={loading} />

        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.textSecondary }]}>{t('auth_or')}</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>
        <GoogleSignInButton />

        <Link href="/(auth)/register" style={styles.link}>
          <Text>
            {t('auth_no_account')} <Text style={styles.linkStrong}>{t('auth_sign_up')}</Text>
          </Text>
        </Link>

        <View style={styles.demoBox}>
          <Text style={styles.demoText}>Demo: user@sportconnect.demo / DemoPassword123!</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { padding: spacing.xl, paddingTop: 80, flexGrow: 1 },
    logo: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: spacing.xl },
    title: { fontSize: 26, fontWeight: '800', color: colors.text },
    subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 4, marginBottom: spacing.xl },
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
    link: { marginTop: spacing.xl, alignSelf: 'center' },
    linkStrong: { color: colors.primary, fontWeight: '700' },
    demoBox: { marginTop: spacing.xl, backgroundColor: colors.surface, padding: spacing.md, borderRadius: 12 },
    demoText: { fontSize: 12, color: colors.textSecondary },
  });
