import { ArrowLeft, CheckCircle2, PartyPopper } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useLocation } from '../../contexts/LocationContext';
import { api } from '../../services/api';
import { SPORTS } from '../../theme/sports';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];
const SKILL_LEVEL_KEYS: Record<string, string> = {
  Beginner: 'onboarding.beginner',
  Intermediate: 'onboarding.intermediate',
  Advanced: 'onboarding.advanced',
  Professional: 'onboarding.professional',
};

export function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const { requestLocation, permission } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const [sports, setSports] = useState<string[]>(user?.favoriteSports || []);
  const [level, setLevel] = useState(user?.skillLevel || 'Beginner');
  const [city, setCity] = useState(user?.city || '');
  const [saving, setSaving] = useState(false);

  const STEPS = ['sports', 'level', 'city', 'location', 'finish'] as const;

  function toggleSport(sport: string) {
    setSports((prev) => (prev.includes(sport) ? prev.filter((s) => s !== sport) : [...prev, sport]));
  }

  async function finish() {
    setSaving(true);
    try {
      const res = await api.patch('/users/me', { favoriteSports: sports, skillLevel: level, city });
      updateUser(res.data.data);
    } finally {
      setSaving(false);
      navigate('/app/discover');
    }
  }

  function skip() {
    navigate('/app/discover');
  }

  const current = STEPS[step];

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="card w-full max-w-md p-8">
        <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]" aria-live="polite">
          {t('onboarding.progress', { current: step + 1, total: STEPS.length })}
        </p>
        <div
          className="mb-6 flex gap-1"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-valuetext={t('onboarding.progress', { current: step + 1, total: STEPS.length })}
        >
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[var(--color-primary)]' : 'bg-black/10 dark:bg-white/10'}`}
            />
          ))}
        </div>

        {current === 'sports' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">{t('onboarding.sportsQuestion')}</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('onboarding.sportsHint')}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SPORTS.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSport(s)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    sports.includes(s) ? 'bg-[var(--color-primary)] text-white' : 'bg-black/5 text-[var(--color-text)] dark:bg-white/10'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </>
        )}

        {current === 'level' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">{t('onboarding.levelQuestion')}</h1>
            <div className="mt-5 space-y-2">
              {SKILL_LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l as typeof level)}
                  className={`w-full rounded-xl border px-4 py-3 text-left font-medium transition ${
                    level === l ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text)]' : 'border-[var(--color-border)] text-[var(--color-text)]'
                  }`}
                >
                  {t(SKILL_LEVEL_KEYS[l])}
                </button>
              ))}
            </div>
          </>
        )}

        {current === 'city' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">{t('onboarding.cityQuestion')}</h1>
            <input
              className="input mt-5"
              placeholder={t('onboarding.cityPlaceholder')}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </>
        )}

        {current === 'location' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">{t('onboarding.locationQuestion')}</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {t('onboarding.locationHint')}
            </p>
            <button onClick={requestLocation} className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2">
              {permission === 'granted' ? <><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('onboarding.locationEnabled')}</> : t('onboarding.allowLocation')}
            </button>
          </>
        )}

        {current === 'finish' && (
          <>
            <h1 className="inline-flex items-center gap-2 text-xl font-bold text-[var(--color-text)]">{t('onboarding.finishTitle')} <PartyPopper className="h-6 w-6" aria-hidden="true" /></h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {t('onboarding.finishSubtitle')}
            </p>
          </>
        )}

        <div className="mt-8 flex gap-3">
          {step < STEPS.length - 1 ? (
            <>
              {step > 0 && (
                <button onClick={() => setStep((s) => s - 1)} className="btn-secondary inline-flex items-center justify-center gap-1">
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> {t('common.back')}
                </button>
              )}
              <button onClick={skip} className="btn-secondary flex-1">
                {t('common.skip')}
              </button>
              <button onClick={() => setStep((s) => s + 1)} className="btn-primary flex-1">
                {t('common.next')}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setStep((s) => s - 1)} className="btn-secondary inline-flex items-center justify-center gap-1">
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> {t('common.back')}
              </button>
              <button onClick={finish} disabled={saving} className="btn-primary flex-1">
              {saving ? t('common.saving') : t('onboarding.discoverActivities')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
