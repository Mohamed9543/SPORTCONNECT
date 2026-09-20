import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import type { ThemeChoice } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Locale } from '../../i18n/translations';
import { LOCALE_LABELS } from '../../i18n/translations';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { api, getApiErrorMessage } from '../../services/api';
import { Sun, Moon, Monitor, Download, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { exportToCSV } from '../../utils/csv';

const THEME_OPTIONS: Array<{ value: ThemeChoice; icon: LucideIcon }> = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
];

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLanguage();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [exporting, setExporting] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await api.get('/users/me/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sportconnect-my-data.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast('Your data export has started downloading.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setExporting(false);
    }
  }

  type Row = Record<string, any>;

  async function handleExportCsv() {
    setExportingCsv(true);
    try {
      const data = (await api.get('/users/me/export')).data as Record<string, any>;
      const col = (keys: string[]) => keys.map((k) => ({ header: k, value: (r: Row) => r[k] }));
      const profile: Row[] = data.profile ? [data.profile] : [];
      const sets: Array<[string, Row[], string[]]> = [
        ['profile', profile, ['_id', 'firstName', 'lastName', 'email', 'city', 'bio', 'favoriteSports', 'skillLevel', 'role', 'points', 'createdAt']],
        ['bookings', data.reservations ?? [], ['_id', 'bookingCode', 'facility', 'date', 'startTime', 'endTime', 'price', 'status', 'paymentStatus', 'createdAt']],
        ['activities', data.organizedActivities ?? [], ['_id', 'title', 'sport', 'address', 'date', 'startTime', 'endTime', 'maxParticipants', 'price', 'skillLevel', 'status', 'createdAt']],
        ['favorites', data.favorites ?? [], ['_id', 'targetType', 'targetId', 'createdAt']],
        ['reviews', data.reviews ?? [], ['_id', 'targetType', 'targetId', 'rating', 'comment', 'createdAt']],
      ];
      for (const [name, rows, keys] of sets) {
        if (rows.length > 0) exportToCSV(name, rows, col(keys));
      }
      toast(t('settings.exportCsvDone'));
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setExportingCsv(false);
    }
  }

  async function handleDelete(e: FormEvent) {
    e.preventDefault();
    setDeleteError('');
    setDeleting(true);
    try {
      await api.delete('/users/me', { data: { password: deletePassword } });
      logout();
      navigate('/');
    } catch (err) {
      setDeleteError(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('settings.title')}</h1>

      <section className="card p-5">
        <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('settings.appearance')}</h2>
        <div className="flex gap-2">
          {THEME_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                theme === opt.value
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border-[var(--color-border)] text-[var(--color-text)]'
              }`}
            >
              <opt.icon size={16} aria-hidden="true" className="mr-1 inline-block align-[-2px]" />
              {t(`settings.${opt.value}`)}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('settings.language')}</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
            <button
              key={code}
              onClick={() => setLocale(code)}
              className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                locale === code
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border-[var(--color-border)] text-[var(--color-text)]'
              }`}
            >
              {LOCALE_LABELS[code]}
            </button>
          ))}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-bold text-[var(--color-text)]">{t('settings.account')}</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">{user?.email}</p>
        <button onClick={handleExport} disabled={exporting} className="btn-secondary inline-flex w-full items-center justify-center gap-2">
          {exporting ? (
            t('common.loading')
          ) : (
            <>
              <Download size={16} aria-hidden="true" />
              {t('settings.exportData')}
            </>
          )}
        </button>
        <button onClick={handleExportCsv} disabled={exportingCsv} className="btn-secondary inline-flex w-full items-center justify-center gap-2">
          {exportingCsv ? (
            t('common.loading')
          ) : (
            <>
              <Download size={16} aria-hidden="true" />
              {t('settings.exportCsv')}
            </>
          )}
        </button>
        <button
          onClick={() => setConfirmOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-error)] px-5 py-2.5 font-semibold text-[var(--color-error)] transition hover:bg-[var(--color-error)]/10"
        >
          <Trash2 size={16} aria-hidden="true" />
          {t('settings.deleteAccount')}
        </button>
      </section>

      {confirmOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleDelete} className="card w-full max-w-sm space-y-3 p-6">
            <h2 className="font-bold text-[var(--color-error)]">{t('settings.deleteAccount')}</h2>
            <p className="text-sm text-[var(--color-text-secondary)]">{t('settings.confirmPassword')}</p>
            {user?.email && (
              <input
                type="password"
                required
                className="input"
                placeholder={t('auth.password')}
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
              />
            )}
            {deleteError && <p className="text-sm text-[var(--color-error)]">{deleteError}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => setConfirmOpen(false)} className="btn-secondary flex-1">
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={deleting}
                className="flex-1 rounded-xl bg-[var(--color-error)] px-5 py-2.5 font-semibold text-white"
              >
                {deleting ? t('common.loading') : t('common.confirm')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
