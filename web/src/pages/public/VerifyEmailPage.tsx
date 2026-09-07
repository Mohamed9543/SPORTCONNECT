import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, getApiErrorMessage } from '../../services/api';

export function VerifyEmailPage() {
  const { token = '' } = useParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch((err) => {
        setError(getApiErrorMessage(err));
        setStatus('error');
      });
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <div className="card w-full max-w-md p-8 text-center">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-lg font-bold">
          <span>⚡</span> SportConnect
        </Link>

        {status === 'loading' && <p className="text-[var(--color-text-secondary)]">Verifying your email...</p>}
        {status === 'success' && (
          <>
            <p className="text-lg font-semibold text-[var(--color-primary)]">Email verified!</p>
            <Link to="/login" className="btn-primary mt-4 inline-flex">
              Go to login
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-lg font-semibold text-[var(--color-error)]">Verification failed</p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{error}</p>
          </>
        )}
      </div>
    </div>
  );
}
