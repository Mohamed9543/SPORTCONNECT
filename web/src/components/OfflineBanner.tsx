import { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function OfflineBanner() {
  const { t } = useLanguage();
  const [online, setOnline] = useState(navigator.onLine);
  const [restored, setRestored] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleOnline() {
      setOnline(true);
      setRestored(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setRestored(false), 3000);
    }
    function handleOffline() {
      if (timer.current) clearTimeout(timer.current);
      setRestored(false);
      setOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (online && restored) {
    return (
      <div
        role="status"
        className="fixed inset-x-0 top-0 z-50 bg-emerald-600 py-2 text-center text-sm font-medium text-white"
      >
        <Wifi className="me-2 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
        {t('offline.restored')}
      </div>
    );
  }
  if (online) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white"
    >
      <WifiOff className="me-2 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
      {t('offline.banner')}
    </div>
  );
}
