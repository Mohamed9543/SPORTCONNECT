import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { GroupItem, PaginationMeta } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../contexts/ToastContext';
import { EmptyState } from '../../components/EmptyState';

export function AdminGroupsPage() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<GroupItem | null>(null);
  const { toast } = useToast();

  function load() {
    adminService.groups({ page }).then((r) => {
      setGroups(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(load, [page]);

  async function confirmDelete() {
    if (!target) return;
    await adminService.deleteGroup(target._id);
    toast('Group removed');
    setTarget(null);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Groups</h1>

      {groups.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No groups yet" />
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Sport</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Members</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">{g.name}</td>
                  <td className="px-4 py-3">
                    <span className="pill">{g.sport}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">{g.city}</td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">{g.memberCount}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setTarget(g)} className="text-xs font-semibold text-[var(--color-error)]">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} page={page} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete this group?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
