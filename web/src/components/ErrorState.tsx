interface Props {
  onRetry?: () => void;
}

export function ErrorState({ onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center">
      <p className="text-base font-semibold text-[var(--color-text)]">Something went wrong</p>
      <p className="text-sm text-[var(--color-text-secondary)]">We couldn't load this content.</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-2">
          Try again
        </button>
      )}
    </div>
  );
}
