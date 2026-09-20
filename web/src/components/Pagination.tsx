import type { PaginationMeta } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  meta?: PaginationMeta;
  page: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, page, onPageChange }: Props) {
  if (!meta || meta.totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-[var(--color-text-secondary)]">
        Page {meta.page} of {meta.totalPages} · {meta.total} total
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="btn-secondary px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="inline h-4 w-4 align-text-bottom" aria-hidden="true" /> Previous
        </button>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= meta.totalPages}
          className="btn-secondary px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next <ChevronRight className="inline h-4 w-4 align-text-bottom" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
