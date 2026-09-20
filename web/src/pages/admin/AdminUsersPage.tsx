import { useEffect, useState } from 'react';
import { ExportCsvButton } from './ExportCsvButton';
import type { CsvColumn } from '../../utils/csv';
import { adminService } from '../../services/resourceService';
import type { User, PaginationMeta } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';

const ROLE_FILTERS = [
  { value: '', labelKey: 'admin.users.roleAll' },
  { value: 'USER', labelKey: 'admin.users.roleUsers' },
  { value: 'ORGANIZER', labelKey: 'admin.users.roleClubOwners' },
  { value: 'ADMIN', labelKey: 'admin.users.roleAdmins' },
];

const USER_COLUMNS: CsvColumn<User>[] = [
  { header: 'id', value: (u) => u._id },
  { header: 'firstName', value: (u) => u.firstName },
  { header: 'lastName', value: (u) => u.lastName },
  { header: 'email', value: (u) => u.email },
  { header: 'role', value: (u) => u.role },
  { header: 'suspended', value: (u) => u.isSuspended },
  { header: 'suspensionReason', value: (u) => u.suspensionReason },
  { header: 'createdAt', value: (u) => u.createdAt },
];

export function AdminUsersPage() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [page, setPage] = useState(1);
  const [suspendTarget, setSuspendTarget] = useState<User | null>(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  function load() {
    adminService.users({ search: search || undefined, role: role || undefined, page }).then((r) => {
      setUsers(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(() => {
    const handle = setTimeout(load, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, role, page]);

  useEffect(() => setPage(1), [search, role]);

  const visibleUsers =
    statusFilter === 'all' ? users : users.filter((u) => (statusFilter === 'suspended' ? u.isSuspended : !u.isSuspended));

  async function confirmSuspend() {
    if (!suspendTarget) return;
    await adminService.setSuspension(suspendTarget._id, true, suspendReason || undefined);
    toast(t('admin.users.toastSuspended', { name: `${suspendTarget.firstName} ${suspendTarget.lastName}` }));
    setSuspendTarget(null);
    setSuspendReason('');
    load();
  }

  async function reactivate(u: User) {
    await adminService.setSuspension(u._id, false);
    toast(t('admin.users.toastReactivated', { name: `${u.firstName} ${u.lastName}` }));
    load();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await adminService.deleteUser(deleteTarget._id);
    toast(t('admin.users.toastDeleted'));
    setDeleteTarget(null);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.users.title')}</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder={t('admin.users.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)}>
          {ROLE_FILTERS.map((r) => (
            <option key={r.value} value={r.value}>
              {t(r.labelKey)}
            </option>
          ))}
        </select>
        <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}>
          <option value="all">{t('admin.common.allStatuses')}</option>
          <option value="active">{t('admin.users.statusActive')}</option>
          <option value="suspended">{t('admin.users.statusSuspended')}</option>
        </select>
        <ExportCsvButton resource="users" rows={visibleUsers} columns={USER_COLUMNS} />
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">{t('common.name')}</th>
              <th className="px-4 py-3">{t('admin.common.email')}</th>
              <th className="px-4 py-3">{t('admin.users.role')}</th>
              <th className="px-4 py-3">{t('admin.common.status')}</th>
              <th className="px-4 py-3">{t('admin.common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {visibleUsers.map((u) => (
              <tr key={u._id} className="border-b border-[var(--color-border)] last:border-0">
                <td className="px-4 py-3 font-medium text-[var(--color-text)]">
                  {u.firstName} {u.lastName}
                </td>
                <td className="px-4 py-3 text-[var(--color-text-secondary)]">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="pill">{u.role}</span>
                </td>
                <td className="px-4 py-3">
                  {u.isSuspended ? (
                    <span className="pill bg-red-100 text-red-700" title={u.suspensionReason || undefined}>
                      {t('admin.users.statusSuspended')}
                    </span>
                  ) : (
                    <span className="pill bg-green-100 text-green-700">{t('admin.users.statusActive')}</span>
                  )}
                </td>
                <td className="flex gap-2 px-4 py-3">
                  {u.isSuspended ? (
                    <button onClick={() => reactivate(u)} className="text-xs font-semibold text-amber-600">
                      {t('admin.users.reactivate')}
                    </button>
                  ) : (
                    <button onClick={() => setSuspendTarget(u)} className="text-xs font-semibold text-amber-600">
                      {t('admin.users.suspend')}
                    </button>
                  )}
                  <button onClick={() => setDeleteTarget(u)} className="text-xs font-semibold text-red-600">
                    {t('common.delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} page={page} onPageChange={setPage} />

      {suspendTarget && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4">
          <div className="card w-full max-w-sm p-6">
            <h2 className="font-bold text-[var(--color-text)]">
              {t('admin.users.suspendModalTitle', { name: `${suspendTarget.firstName} ${suspendTarget.lastName}` })}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('admin.users.suspendModalDesc')}</p>
            <textarea
              className="input mt-3"
              rows={3}
              placeholder={t('admin.users.suspendReasonPlaceholder')}
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
            />
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => {
                  setSuspendTarget(null);
                  setSuspendReason('');
                }}
                className="btn-secondary flex-1"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={confirmSuspend}
                className="flex-1 rounded-xl bg-amber-600 px-5 py-2.5 font-semibold text-white hover:opacity-90"
              >
                {t('admin.users.suspend')}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('admin.users.deleteModalTitle', { name: `${deleteTarget?.firstName} ${deleteTarget?.lastName}` })}
        description={t('admin.common.actionCannotBeUndone')}
        confirmLabel={t('common.delete')}
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
