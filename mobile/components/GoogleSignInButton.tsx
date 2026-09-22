import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { Lock, Globe } from 'lucide-react-native';
import { IconText } from './IconText';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import * as authService from '../services/authService';
import { getApiErrorMessage } from '../services/api';
import { radius, spacing } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';

WebBrowser.maybeCompleteAuthSession();

// Only the web client id is guaranteed to be set today (see mobile/.env). Android/iOS client
// ids are optional: without them, expo-auth-session falls back to the web id via Expo's auth
// proxy, which works for Expo Go / development but is not guaranteed for a standalone build.
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

export function GoogleSignInButton() {
  const { loginWithTokens } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const styles = getStyles(colors);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    authService
      .googleAuthStatus()
      .then((s) => setServerConfigured(s.configured))
      .catch(() => setServerConfigured(false));
  }, []);

  const hasClientId = Boolean(WEB_CLIENT_ID || ANDROID_CLIENT_ID || IOS_CLIENT_ID);

  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    clientId: WEB_CLIENT_ID,
    webClientId: WEB_CLIENT_ID,
    androidClientId: ANDROID_CLIENT_ID || undefined,
    iosClientId: IOS_CLIENT_ID || undefined,
  });

  async function handlePress() {
    setError('');
    setBusy(true);
    try {
      const result = await promptAsync();
      if (result.type !== 'success') {
        if (result.type === 'error') setError(t('auth_google_failed'));
        return;
      }
      const idToken = result.params?.id_token;
      if (!idToken) {
        setError(t('auth_google_failed'));
        return;
      }
      const { user, accessToken, refreshToken } = await authService.googleLogin(idToken);
      await loginWithTokens(user, accessToken, refreshToken);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (serverConfigured === false || !hasClientId) {
    return (
      <Pressable disabled style={[styles.button, styles.disabled]} accessibilityRole="button">
        <IconText icon={Lock} size={16} color={colors.textSecondary} gap={8}>
          {t('auth_google_continue')}
        </IconText>
      </Pressable>
    );
  }

  return (
    <>
      <Pressable
        onPress={handlePress}
        disabled={!request || busy}
        style={[styles.button, (!request || busy) && styles.disabled]}
        accessibilityRole="button"
      >
        {busy ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <IconText icon={Globe} size={16} color={colors.text} gap={8}>
            {t('auth_google_continue')}
          </IconText>
        )}
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      minHeight: 48,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    disabled: { opacity: 0.5 },
    error: { marginTop: spacing.xs, textAlign: 'center', fontSize: 12, color: colors.error },
  });
