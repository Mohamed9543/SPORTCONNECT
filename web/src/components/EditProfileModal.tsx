import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { usersService } from '../services/resourceService';
import { getApiErrorMessage } from '../services/api';
import { SPORTS, SPORT_ICONS } from '../theme/sports';
import type { User } from '../types';
import { X } from 'lucide-react';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'] as const;
const SKILL_LEVEL_KEYS: Record<string, string> = {
  Beginner: 'onboarding.beginner',
  Intermediate: 'onboarding.intermediate',
  Advanced: 'onboarding.advanced',
  Professional: 'onboarding.professional',
};
const CITY_SUGGESTIONS = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Manouba',
  'Nabeul',
  'Hammamet',
  'Sousse',
  'Monastir',
  'Sfax',
  'Bizerte',
  'Kairouan',
  'Djerba',
];
const BIO_MAX_LENGTH = 160;

interface Props {
  user: User;
  onClose: () => void;
  onSaved: (patch: Partial<User>) => void;
}

export function EditProfileModal({ user, onClose, onSaved }: Props) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    city: user.city || '',
    bio: user.bio || '',
    favoriteSports: user.favoriteSports,
    skillLevel: user.skillLevel,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleSport(sport: string) {
    update(
      'favoriteSports',
      form.favoriteSports.includes(sport)
        ? form.favoriteSports.filter((s) => s !== sport)
        : [...form.favoriteSports, sport],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await usersService.updateProfile(form);
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none p-6 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-text)]">{t('profile.editProfileTitle')}</h2>
          <button onClick={onClose} className="text-[var(--color-text-secondary)]" aria-label={t('common.cancel')}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('profile.firstName')}</label>
              <input required className="input" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('profile.lastName')}</label>
              <input required className="input" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('profile.city')}</label>
            <input
              className="input"
              list="profile-city-suggestions"
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
            />
            <datalist id="profile-city-suggestions">
              {CITY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-sm font-medium text-[var(--color-text)]">{t('profile.bio')}</label>
              <span className="text-xs text-[var(--color-text-secondary)]">
                {form.bio.length} / {BIO_MAX_LENGTH}
              </span>
            </div>
            <textarea
              className="input"
              rows={3}
              maxLength={BIO_MAX_LENGTH}
              placeholder={t('profile.bioPlaceholder')}
              value={form.bio}
              onChange={(e) => update('bio', e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('profile.favoriteSports')}</label>
            <div className="flex flex-wrap gap-2">
              {SPORTS.map((s) => {
                const active = form.favoriteSports.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSport(s)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                      active
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                        : 'border-[var(--color-border)] text-[var(--color-text)]'
                    }`}
                  >
                    {SPORT_ICONS[s]} {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('profile.level')}</label>
            <select className="input" value={form.skillLevel} onChange={(e) => update('skillLevel', e.target.value as typeof form.skillLevel)}>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {t(SKILL_LEVEL_KEYS[lvl])}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              {t('common.cancel')}
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
