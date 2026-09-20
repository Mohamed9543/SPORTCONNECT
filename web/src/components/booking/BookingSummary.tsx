import { Loader2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Facility, Slot } from '../../types';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

export function slotDurationMinutes(slot: Pick<Slot, 'startTime' | 'endTime'>): number {
  return Math.max(0, toMinutes(slot.endTime) - toMinutes(slot.startTime));
}

export function slotPrice(facility: Pick<Facility, 'pricePerHour'>, slot: Pick<Slot, 'startTime' | 'endTime'>): number {
  return Math.round(((facility.pricePerHour * slotDurationMinutes(slot)) / 60) * 100) / 100;
}

interface Props {
  facility: Facility;
  slot: Slot;
  date: string;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BookingSummary({ facility, slot, date, busy, onConfirm, onCancel }: Props) {
  const { t } = useLanguage();
  const minutes = slotDurationMinutes(slot);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const duration = [h > 0 ? `${h} ${t('booking.hoursShort')}` : '', m > 0 ? `${m} ${t('booking.minutesShort')}` : '']
    .filter(Boolean)
    .join(' ');

  const rows: [string, string][] = [
    [t('booking.summary.facility'), facility.name],
    [t('booking.summary.date'), new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })],
    [t('booking.summary.slot'), `${slot.startTime} - ${slot.endTime}`],
    [t('booking.summary.duration'), duration],
    [t('booking.summary.price'), `${slotPrice(facility, slot)} ${t('booking.currency')}`],
  ];

  return (
    <section className="card p-5" aria-labelledby="booking-summary-title">
      <h2 id="booking-summary-title" className="mb-3 text-lg font-bold text-[var(--color-text)]">
        {t('booking.summary.title')}
      </h2>
      <dl className="divide-y divide-black/5 dark:divide-white/10">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 py-2 text-sm">
            <dt className="text-[var(--color-text-secondary)]">{label}</dt>
            <dd className="text-end font-semibold text-[var(--color-text)]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={onConfirm} disabled={busy} className="btn-primary w-full sm:w-auto" data-testid="booking-confirm">
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {busy ? t('booking.summary.confirming') : t('booking.summary.confirm')}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className="btn-secondary w-full sm:w-auto">
          {t('booking.summary.change')}
        </button>
      </div>
    </section>
  );
}
