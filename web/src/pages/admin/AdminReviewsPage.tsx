import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { Review, PaginationMeta } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../contexts/ToastContext';
import { EmptyState } from '../../components/EmptyState';

export function AdminReviewsPage() {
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
    toast('Review removed');
    setTarget(null);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Reviews</h1>

      {reviews.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No reviews yet" />
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text)]">
                    {r.user ? `${r.user.firstName} ${r.user.lastName}` : 'Deleted user'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="pill">{r.targetType}</span>
                  </td>
                  <td className="px-4 py-3">⭐ {r.rating}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-[var(--color-text-secondary)]">{r.comment}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setTarget(r)} className="text-xs font-semibold text-[var(--color-error)]">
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
        title="Delete this review?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
