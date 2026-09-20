import { useState } from 'react';
import { Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../services/authService';
import { getApiErrorMessage } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

export function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="card w-full max-w-md p-8">
        <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-bold">
          <Zap size={20} aria-hidden="true" className="text-[var(--color-primary)]" /> SportConnect
        </Link>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('forgotPassword.title')}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {t('forgotPassword.subtitle')}
        </p>

        {sent ? (
          <p className="mt-6 rounded-xl bg-black/5 dark:bg-white/10 p-4 text-sm text-[var(--color-text-secondary)]">
            {t('forgotPassword.sentPrefix')} <strong>{email}</strong>{t('forgotPassword.sentSuffix')}
          </p>
        ) : (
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

            {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? t('common.sending') : t('forgotPassword.sendLink')}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          <Link to="/login" className="font-semibold text-[var(--color-primary)]">
            {t('forgotPassword.backToLogin')}
          </Link>
        </p>
      </div>
    </div>
  );
}
