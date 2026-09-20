import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface Props {
  code: string;
  onViewBookings: () => void;
  onBack: () => void;
}

export function BookingSuccess({ code, onViewBookings, onBack }: Props) {
  const { t } = useLanguage();
  return (
    <div className="card mx-auto max-w-md p-6 text-center" role="status">
      <CheckCircle2 className="mx-auto h-14 w-14 text-[var(--color-primary)]" aria-hidden="true" />
      <h1 className="mt-3 text-2xl font-bold text-[var(--color-text)]">{t('booking.success.title')}</h1>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('booking.success.subtitle')}</p>
      <p className="mt-5 text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">{t('booking.success.code')}</p>
      <p dir="ltr" className="mt-1 break-all rounded-xl bg-black/5 px-3 py-2 font-mono text-xl font-bold text-[var(--color-text)] dark:bg-white/10">
        {code}
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button type="button" onClick={onViewBookings} className="btn-primary w-full sm:w-auto">
          {t('booking.success.viewBookings')}
        </button>
        <button type="button" onClick={onBack} className="btn-secondary w-full sm:w-auto">
          {t('booking.success.backToFacility')}
        </button>
      </div>
    </div>
  );
}
