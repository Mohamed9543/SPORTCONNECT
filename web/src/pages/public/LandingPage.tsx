import { Link } from 'react-router-dom';
import { Search, CalendarCheck, Trophy, Building2, MapPin, Activity, Users, UserPlus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Zap } from 'lucide-react';
import { SPORT_ICONS } from '../../theme/sports';
import { useLanguage } from '../../contexts/LanguageContext';

const STEPS: Array<{ key: string; icon: LucideIcon }> = [
  { key: 'discover', icon: Search },
  { key: 'book', icon: CalendarCheck },
  { key: 'play', icon: Trophy },
];

const FEATURES: Array<{ key: string; icon: LucideIcon }> = [
  { key: 'clubs', icon: Building2 },
  { key: 'facilities', icon: MapPin },
  { key: 'activities', icon: Activity },
  { key: 'groups', icon: Users },
  { key: 'players', icon: UserPlus },
];

export function LandingPage() {
  const { t } = useLanguage();

  const STATS = [
    { label: 'Clubs & facilities', value: '45+' },
    { label: 'Weekly activities', value: '15+' },
    { label: 'Active players', value: '500+' },
    { label: 'Cities covered', value: '5' },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
          <Zap size={20} aria-hidden="true" className="text-[var(--color-primary)]" /> SportConnect
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary">
            {t('landing.login')}
          </Link>
          <Link to="/register" className="btn-primary">
            {t('landing.getStarted')}
          </Link>
        </div>
      </header>

      <section className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center">
        <span className="pill mb-4">{t('landing.tagline')}</span>
        <h1 className="text-4xl font-extrabold leading-tight text-[var(--color-text)] sm:text-5xl">
          {t('landing.heroLine1')}
          <br />
          {t('landing.heroLine2')}
          <br />
          {t('landing.heroLine3')}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-[var(--color-text-secondary)]">{t('landing.subtitle')}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/register" className="btn-primary px-8 py-3 text-base">
            {t('landing.ctaExplore')}
          </Link>
          <Link to="/register" className="btn-secondary px-8 py-3 text-base">
            {t('landing.ctaFindActivity')}
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="card grid grid-cols-2 gap-4 p-6 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-extrabold text-[var(--color-primary)]">{s.value}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold text-[var(--color-text)]">{t('landing.popularSports')}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {Object.entries(SPORT_ICONS).map(([name, icon]) => (
            <Link
              key={name}
              to="/register"
              className="card flex flex-col items-center gap-2 px-3 py-5 text-center transition hover:shadow-md"
            >
              <span className="text-3xl">{icon}</span>
              <span className="text-sm font-medium text-[var(--color-text)]">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold text-[var(--color-text)]">{t('landing.how.title')}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.key} className="card flex flex-col gap-3 p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold text-white">
                  {i + 1}
                </span>
                <step.icon size={24} aria-hidden="true" className="text-[var(--color-primary)]" />
              </div>
              <h3 className="text-lg font-bold text-[var(--color-text)]">{t(`landing.how.${step.key}.title`)}</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">{t(`landing.how.${step.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold text-[var(--color-text)]">{t('landing.features.title')}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => (
            <div key={feat.key} className="card flex flex-col gap-2 p-5">
              <feat.icon size={24} aria-hidden="true" className="text-[var(--color-primary)]" />
              <h3 className="font-bold text-[var(--color-text)]">{t(`landing.features.${feat.key}.title`)}</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">{t(`landing.features.${feat.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex rounded-2xl shadow-sm flex-col items-center gap-4 bg-[var(--color-primary)] px-6 py-12 text-center text-white">
          <h2 className="text-3xl font-bold">{t('landing.ctaTitle')}</h2>
          <p className="max-w-md text-white/90">{t('landing.ctaSubtitle')}</p>
          <Link to="/register" className="rounded-xl bg-white px-8 py-3 font-semibold text-[var(--color-primary)]">
            {t('landing.ctaButton')}
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--color-border)] py-8 text-center text-sm text-[var(--color-text-secondary)]">
        © {new Date().getFullYear()} SportConnect. {t('landing.tagline')}
      </footer>
    </div>
  );
}
