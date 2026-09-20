import { useState } from 'react';
import { Zap } from 'lucide-react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { resetPassword } from '../../services/authService';
import { PasswordInput } from '../../components/PasswordInput';
import { getApiErrorMessage } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

export function ResetPasswordPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError(t('resetPassword.passwordMismatch'));
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login'), 2000);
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
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('resetPassword.title')}</h1>

        {done ? (
          <p className="mt-6 text-sm font-medium text-[var(--color-primary)]">
            {t('resetPassword.successMessage')}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <PasswordInput
              label={t('resetPassword.newPassword')}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordInput
              label={t('resetPassword.confirmNewPassword')}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? t('resetPassword.resetting') : t('resetPassword.submit')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
