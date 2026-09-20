import { Check } from 'lucide-react';

interface Props {
  steps: string[];
  current: number;
  ariaLabel: string;
  progressLabel: string;
}

export function StepIndicator({ steps, current, ariaLabel, progressLabel }: Props) {
  return (
    <nav aria-label={ariaLabel} className="mb-6">
      <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]" aria-live="polite">
        {progressLabel}
      </p>
      <ol className="flex items-center gap-2">
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className="flex min-w-0 flex-1 items-center gap-2" aria-current={active ? 'step' : undefined}>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done || active
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-black/10 text-[var(--color-text-secondary)] dark:bg-white/10'
                }`}
              >
                {done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </span>
              <span
                className={`truncate text-xs font-medium ${active ? 'text-[var(--color-text)]' : 'text-[var(--color-text-secondary)]'}`}
              >
                {label}
              </span>
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-0.5 min-w-2 flex-1 rounded ${done ? 'bg-[var(--color-primary)]' : 'bg-black/10 dark:bg-white/10'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
