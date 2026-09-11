import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../services/authService';
import { getApiErrorMessage } from '../../services/api';

export function ForgotPasswordPage() {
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
          <span>⚡</span> SportConnect
        </Link>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Forgot your password?</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Enter your email and we'll send you a reset link.
        </p>

        {sent ? (
          <p className="mt-6 rounded-xl bg-black/5 dark:bg-white/10 p-4 text-sm text-[var(--color-text-secondary)]">
            If an account exists for <strong>{email}</strong>, a password reset email was sent. In this local/demo
            environment without SMTP configured, the reset link is printed to the server console instead.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-[var(--color-text)]">
                Email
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
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          <Link to="/login" className="font-semibold text-[var(--color-primary)]">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
