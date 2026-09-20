import { useEffect, useState } from 'react';
import { googleAuthService } from '../services/resourceService';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { getApiErrorMessage } from '../services/api';
import { Lock } from 'lucide-react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export function GoogleSignInButton() {
  const { loginWithTokens } = useAuth();
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    googleAuthService
      .status()
      .then((s) => setServerConfigured(s.configured))
      .catch(() => setServerConfigured(false));
  }, []);

  useEffect(() => {
    if (!serverConfigured || !GOOGLE_CLIENT_ID) return;

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => {
      const container = document.getElementById('google-signin-button');
      if (!window.google || !container) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          try {
            const res = await api.post('/auth/google', { idToken: response.credential });
            const { user, accessToken, refreshToken } = res.data.data;
            loginWithTokens(user, accessToken, refreshToken);
            window.location.href = '/app/discover';
          } catch (err) {
            setError(getApiErrorMessage(err));
          }
        },
      });
      window.google.accounts.id.renderButton(container, { theme: 'outline', size: 'large', width: 320 });
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [serverConfigured, loginWithTokens]);

  if (serverConfigured === false || !GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        disabled
        title="Google sign-in isn't configured on this deployment yet"
        className="btn-secondary w-full opacity-50"
      >
        <Lock className="h-4 w-4" aria-hidden="true" /> Continue with Google
      </button>
    );
  }

  return (
    <div>
      <div id="google-signin-button" className="flex justify-center" />
      {error && <p className="mt-2 text-center text-xs text-[var(--color-error)]">{error}</p>}
    </div>
  );
}
