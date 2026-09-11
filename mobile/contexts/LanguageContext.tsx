import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { RTL_LOCALES, TRANSLATIONS } from '../i18n/translations';
import type { Locale } from '../i18n/translations';

const LANGUAGE_STORAGE_KEY = 'sportconnect_language';
const SUPPORTED_LOCALES: Locale[] = ['fr', 'en', 'ar', 'tn'];

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function detectDeviceLocale(): Locale {
  const deviceLanguage = Localization.getLocales()[0]?.languageCode;
  if (deviceLanguage && SUPPORTED_LOCALES.includes(deviceLanguage as Locale)) {
    return deviceLanguage as Locale;
  }
  return 'fr';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('fr');

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then((stored) => {
      if (stored && SUPPORTED_LOCALES.includes(stored as Locale)) {
        setLocaleState(stored as Locale);
      } else {
        setLocaleState(detectDeviceLocale());
      }
    });
  }, []);

  useEffect(() => {
    const isRtl = RTL_LOCALES.includes(locale);
    // NOTE: I18nManager.forceRTL only takes effect after the app is fully
    // reloaded/restarted — this is a real React Native platform limitation
    // for layout-direction changes, not something we can work around here.
    if (I18nManager.isRTL !== isRtl) {
      I18nManager.forceRTL(isRtl);
    }
  }, [locale]);

  function setLocale(next: Locale) {
    setLocaleState(next);
    AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, next).catch(() => undefined);
  }

  function t(key: string): string {
    return TRANSLATIONS[locale]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  }

  const isRtl = RTL_LOCALES.includes(locale);

  const value = useMemo(() => ({ locale, setLocale, t, isRtl }), [locale, isRtl]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
