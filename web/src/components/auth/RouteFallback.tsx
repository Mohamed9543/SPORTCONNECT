import { Loader2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export function RouteFallback() {
  const { t } = useLanguage();
  return (
    <div role="status" aria-live="polite" className="flex min-h-[40vh] items-center justify-center gap-2 text-[var(--color-text-secondary)]">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      <span className="text-sm">{t('common.loadingPage')}</span>
    </div>
  );
}
