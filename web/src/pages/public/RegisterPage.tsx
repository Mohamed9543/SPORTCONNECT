import { useState } from 'react';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { PasswordInput } from '../../components/PasswordInput';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { StepIndicator } from '../../components/auth/StepIndicator';
import { getApiErrorMessage } from '../../services/api';

export function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    city: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const [step, setStep] = useState(0);
  const STEP_COUNT = 2;

  function validateStep(n: number): string {
    if (n === 0) {
      if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return t('auth.email') + ': ' + t('auth.fieldRequired');
      if (form.password.length < 8) return t('auth.passwordTooShort');
      if (form.password !== form.confirmPassword) return t('auth.passwordMismatch');
    } else {
      if (!form.firstName.trim()) return t('auth.firstName') + ': ' + t('auth.fieldRequired');
      if (!form.lastName.trim()) return t('auth.lastName') + ': ' + t('auth.fieldRequired');
    }
    return '';
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const problem = validateStep(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    if (step < STEP_COUNT - 1) {
      setStep((s) => s + 1);
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/onboarding');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const lastStep = step === STEP_COUNT - 1;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4 py-10">
      <div className="card w-full max-w-md p-5 sm:p-8">
        <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
          <Zap size={20} aria-hidden="true" className="text-[var(--color-primary)]" /> SportConnect
        </Link>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('auth.createAccount')}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('auth.registerSubtitle')}</p>

        <div className="mt-6">
          <StepIndicator
            steps={[t('auth.step.account'), t('auth.step.profile')]}
            current={step}
            ariaLabel={t('auth.step.nav')}
            progressLabel={t('auth.step.progress', { current: step + 1, total: STEP_COUNT })}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {step === 0 && (
            <>
              <div>
                <label htmlFor="reg-email" className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('auth.email')}</label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                />
              </div>
              <PasswordInput
                label={t('auth.password')}
                required
                minLength={8}
                showStrength
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
              />
              <PasswordInput
                label={t('auth.confirmPassword')}
                required
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => update('confirmPassword', e.target.value)}
              />
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-first" className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('auth.firstName')}</label>
                  <input
                    id="reg-first"
                    required
                    autoComplete="given-name"
                    className="input"
                    value={form.firstName}
                    onChange={(e) => update('firstName', e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="reg-last" className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('auth.lastName')}</label>
                  <input
                    id="reg-last"
                    required
                    autoComplete="family-name"
                    className="input"
                    value={form.lastName}
                    onChange={(e) => update('lastName', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-city" className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('auth.city')}</label>
                <input id="reg-city" className="input" autoComplete="address-level2" value={form.city} onChange={(e) => update('city', e.target.value)} />
              </div>
            </>
          )}

          {error && <p role="alert" className="text-sm text-[var(--color-error)]">{error}</p>}

          <div className="flex gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep((s) => s - 1);
                }}
                className="btn-secondary inline-flex flex-1 items-center justify-center gap-1"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> {t('common.back')}
              </button>
            )}
            <button type="submit" disabled={loading} className="btn-primary inline-flex flex-1 items-center justify-center gap-1">
              {lastStep ? (
                loading ? t('auth.creatingAccount') : t('auth.createAccount')
              ) : (
                <>
                  {t('common.next')} <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          <div className="h-px flex-1 bg-[var(--color-border)]" />
          {t('auth.or')}
          <div className="h-px flex-1 bg-[var(--color-border)]" />
        </div>
        <GoogleSignInButton />

        <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          {t('auth.alreadyHaveAccount')}{' '}
          <Link to="/login" className="font-semibold text-[var(--color-primary)]">
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
