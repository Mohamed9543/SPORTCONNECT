import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { AuditLogItem } from '../../services/resourceService';
import type { PaginationMeta } from '../../types';
import { Pagination } from '../../components/Pagination';
import { EmptyState } from '../../components/EmptyState';
import { useLanguage } from '../../contexts/LanguageContext';

export function AdminAuditLogsPage() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);

  const [action, setAction] = useState('');
  const [actor, setActor] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      adminService
        .auditLogs({
          page,
          action: action.trim() || undefined,
          actor: actor.trim() || undefined,
          from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
          to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
        })
        .then((r) => {
          setLogs(r.data);
          setMeta(r.meta);
        });
    }, 300);
    return () => clearTimeout(timer);
  }, [page, action, actor, from, to]);

  const hasFilters = Boolean(action || actor || from || to);
  const setFilter = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.auditLogs.title')}</h1>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('admin.auditLogs.subtitle')}</p>

      <div className="card mt-4 grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <label className="text-xs text-[var(--color-text-secondary)]">
          {t('admin.audit.filterAction')}
          <input className="input mt-1" value={action} onChange={(e) => setFilter(setAction)(e.target.value)} />
        </label>
        <label className="text-xs text-[var(--color-text-secondary)]">
          {t('admin.audit.filterActor')}
          <input className="input mt-1" value={actor} onChange={(e) => setFilter(setActor)(e.target.value)} />
        </label>
        <label className="text-xs text-[var(--color-text-secondary)]">
          {t('admin.audit.from')}
          <input type="date" className="input mt-1" value={from} onChange={(e) => setFilter(setFrom)(e.target.value)} />
        </label>
        <label className="text-xs text-[var(--color-text-secondary)]">
          {t('admin.audit.to')}
          <input type="date" className="input mt-1" value={to} onChange={(e) => setFilter(setTo)(e.target.value)} />
        </label>
        <button
          type="button"
          className="btn-secondary justify-center"
          disabled={!hasFilters}
          onClick={() => {
            setAction('');
            setActor('');
            setFrom('');
            setTo('');
            setPage(1);
          }}
        >
          <X className="h-4 w-4" aria-hidden="true" /> {t('admin.audit.clear')}
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t('admin.auditLogs.emptyTitle')} />
        </div>
      ) : (
        <div className="card mt-4 divide-y divide-[var(--color-border)]">
          {logs.map((l) => (
            <div key={l._id} className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div>
                <p className="font-medium text-[var(--color-text)]">
                  {l.actor ? `${l.actor.firstName} ${l.actor.lastName}` : t('admin.common.deletedUser')}{' '}
                  <span className="font-normal text-[var(--color-text-secondary)]">— {l.action}</span>
                  {l.targetType && <span className="pill ms-2">{l.targetType}</span>}
                </p>
                {l.metadata && Object.keys(l.metadata).length > 0 && (
                  <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{JSON.stringify(l.metadata)}</p>
                )}
              </div>
              <span className="whitespace-nowrap text-xs text-[var(--color-text-secondary)]">
                {new Date(l.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      <Pagination meta={meta} page={page} onPageChange={setPage} />
    </div>
  );
}
