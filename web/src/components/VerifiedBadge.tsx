import { BadgeCheck } from 'lucide-react';

export function VerifiedBadge({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  return (
    <span
      title="Verified by SportConnect"
      className={`inline-flex items-center gap-1 rounded-full bg-[var(--color-primary)] font-semibold text-white ${
        size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      <BadgeCheck className="h-3 w-3" aria-hidden="true" /> Verified
    </span>
  );
}
