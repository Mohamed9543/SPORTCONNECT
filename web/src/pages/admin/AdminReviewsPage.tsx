import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { adminService } from '../../services/resourceService';
import type { Review, PaginationMeta } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../contexts/ToastContext';
import { EmptyState } from '../../components/EmptyState';
import { useLanguage } from '../../contexts/LanguageContext';

export function AdminReviewsPage() {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Review | null>(null);
  const { toast } = useToast();

  function load() {
    adminService.reviews({ page }).then((r) => {
      setReviews(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(load, [page]);

  async function confirmDelete() {
    if (!target) return;
    await adminService.deleteReview(target._id);
    toast(t('admin.reviews.toastRemoved'));
    setTarget(null);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.reviews.title')}</h1>

      {reviews.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t('admin.reviews.emptyTitle')} />
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">{t('admin.reviews.author')}</th>
                <th className="px-4 py-3">{t('admin.common.target')}</th>
                <th className="px-4 py-3">{t('common.rating')}</th>
                <th className="px-4 py-3">{t('admin.reviews.comment')}</th>
                <th className="px-4 py-3">{t('admin.common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text)]">
                    {r.user ? `${r.user.firstName} ${r.user.lastName}` : t('admin.common.deletedUser')}
                  </td>
                  <td className="px-4 py-3">
                    <span className="pill">{r.targetType}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1">
                      <Star size={14} aria-hidden="true" className="text-amber-500" /> {r.rating}
                    </span>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-[var(--color-text-secondary)]">{r.comment}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setTarget(r)} className="text-xs font-semibold text-[var(--color-error)]">
                      {t('common.delete')}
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
        title={t('admin.reviews.confirmTitle')}
        description={t('admin.common.actionCannotBeUndone')}
        confirmLabel={t('common.delete')}
        danger
        onCancel={() => setTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
