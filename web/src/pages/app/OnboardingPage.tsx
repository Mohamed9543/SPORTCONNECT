import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from '../../contexts/LocationContext';
import { api } from '../../services/api';
import { SPORTS } from '../../theme/sports';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];

export function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const { requestLocation, permission } = useLocation();
  const navigate = useNavigate();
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
        <div className="mb-6 flex gap-1">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[var(--color-primary)]' : 'bg-black/10 dark:bg-white/10'}`}
            />
          ))}
        </div>

        {current === 'sports' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">What do you like to play?</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Pick a few — you can change this later.</p>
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
            <h1 className="text-xl font-bold text-[var(--color-text)]">What's your level?</h1>
            <div className="mt-5 space-y-2">
              {SKILL_LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l as typeof level)}
                  className={`w-full rounded-xl border px-4 py-3 text-left font-medium transition ${
                    level === l ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text)]' : 'border-[var(--color-border)] text-[var(--color-text)]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </>
        )}

        {current === 'city' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">Which city are you in?</h1>
            <input
              className="input mt-5"
              placeholder="e.g. Tunis"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </>
        )}

        {current === 'location' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">Enable your location</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              So we can show you clubs, facilities and activities near you.
            </p>
            <button onClick={requestLocation} className="btn-primary mt-5 w-full">
              {permission === 'granted' ? '✅ Location enabled' : 'Allow location access'}
            </button>
          </>
        )}

        {current === 'finish' && (
          <>
            <h1 className="text-xl font-bold text-[var(--color-text)]">You're all set! 🎉</h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Let's find your first activity.
            </p>
          </>
        )}

        <div className="mt-8 flex gap-3">
          {step < STEPS.length - 1 ? (
            <>
              <button onClick={skip} className="btn-secondary flex-1">
                Skip
              </button>
              <button onClick={() => setStep((s) => s + 1)} className="btn-primary flex-1">
                Next
              </button>
            </>
          ) : (
            <button onClick={finish} disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Discover activities'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
