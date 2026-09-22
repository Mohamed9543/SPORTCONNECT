import { useState } from 'react';
import { Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { PasswordInput } from '../../components/PasswordInput';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { getApiErrorMessage } from '../../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/app/discover');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="card w-full max-w-md p-8">
        <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
          <Zap size={20} aria-hidden="true" className="text-[var(--color-primary)]" /> SportConnect
        </Link>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('auth.welcomeBack')}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('auth.loginSubtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-[var(--color-text)]">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <PasswordInput
            label={t('auth.password')}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs font-semibold text-[var(--color-primary)]">
              {t('auth.forgotPassword')}
            </Link>
          </div>

          {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t('auth.loggingIn') : t('auth.login')}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          <div className="h-px flex-1 bg-[var(--color-border)]" />
          {t('auth.or')}
          <div className="h-px flex-1 bg-[var(--color-border)]" />
        </div>
        <GoogleSignInButton />

        <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="font-semibold text-[var(--color-primary)]">
            {t('auth.signUp')}
          </Link>
        </p>

        <div className="mt-6 rounded-xl bg-black/5 p-3 text-xs text-[var(--color-text-secondary)] dark:bg-white/10">
          Demo: user@sportconnect.demo / DemoPassword123!
        </div>
      </div>
    </div>
  );
}
