import { useState } from 'react';
import { Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { PasswordInput } from '../../components/PasswordInput';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
          <Zap size={20} aria-hidden="true" className="text-[var(--color-primary)]" /> SportConnect
        </Link>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('auth.createAccount')}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('auth.registerSubtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">First name</label>
              <input
                required
                className="input"
                value={form.firstName}
                onChange={(e) => update('firstName', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Last name</label>
              <input
                required
                className="input"
                value={form.lastName}
                onChange={(e) => update('lastName', e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">{t('auth.email')}</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">City</label>
            <input className="input" value={form.city} onChange={(e) => update('city', e.target.value)} />
          </div>
          <PasswordInput
            label={t('auth.password')}
            required
            minLength={8}
            showStrength
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />
          <PasswordInput
            label="Confirm password"
            required
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
          />

          {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account...' : t('auth.createAccount')}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          <div className="h-px flex-1 bg-[var(--color-border)]" />
          OR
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
