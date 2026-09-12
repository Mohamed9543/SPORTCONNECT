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

  useEffect(() => {
    adminService.auditLogs({ page }).then((r) => {
      setLogs(r.data);
      setMeta(r.meta);
    });
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.auditLogs.title')}</h1>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('admin.auditLogs.subtitle')}</p>

      {logs.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t('admin.auditLogs.emptyTitle')} />
        </div>
      ) : (
        <div className="card mt-4 divide-y divide-[var(--color-border)]">
          {logs.map((l) => (
            <div key={l._id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-[var(--color-text)]">
                  {l.actor ? `${l.actor.firstName} ${l.actor.lastName}` : t('admin.common.deletedUser')}{' '}
                  <span className="font-normal text-[var(--color-text-secondary)]">— {l.action}</span>
                  {l.targetType && <span className="pill ml-2">{l.targetType}</span>}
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
