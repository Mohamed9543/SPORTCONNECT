import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '../i18n/translations';
import { TRANSLATIONS, RTL_LOCALES } from '../i18n/translations';

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);
const STORAGE_KEY = 'sportconnect_locale';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    return (localStorage.getItem(STORAGE_KEY) as Locale | null) || 'fr';
  });

  const isRtl = RTL_LOCALES.includes(locale);

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  }, [locale, isRtl]);

  function setLocale(next: Locale) {
    setLocaleState(next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  function t(key: string, vars?: Record<string, string | number>): string {
    const raw = TRANSLATIONS[locale][key] ?? TRANSLATIONS.en[key] ?? key;
    if (!vars) return raw;
    return Object.entries(vars).reduce((str, [name, value]) => str.replaceAll(`{${name}}`, String(value)), raw);
  }

  return <LanguageContext.Provider value={{ locale, setLocale, t, isRtl }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
