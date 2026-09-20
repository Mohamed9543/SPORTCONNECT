import { useId, useState } from 'react';
import type { InputHTMLAttributes, KeyboardEvent } from 'react';
import { Eye, EyeOff, TriangleAlert } from 'lucide-react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  showStrength?: boolean;
}

function getStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-[var(--color-error)]' };
  if (score <= 3) return { score, label: 'Medium', color: 'bg-amber-500' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
}

export function PasswordInput({ label, showStrength, value, onKeyUp, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const id = useId();

  function handleKeyEvent(e: KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(e.getModifierState?.('CapsLock') ?? false);
  }

  const strength = showStrength ? getStrength(String(value || '')) : null;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-[var(--color-text)]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className="input pr-11"
          aria-label={label}
          value={value}
          onKeyDown={handleKeyEvent}
          onKeyUp={(e) => {
            handleKeyEvent(e);
            onKeyUp?.(e);
          }}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-secondary)]"
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {capsLockOn && (
        <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400"><TriangleAlert className="mr-1 inline h-3.5 w-3.5 align-text-bottom" aria-hidden="true" />Caps Lock is on</p>
      )}
      {strength && value ? (
        <div className="mt-1.5">
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full ${i < strength.score ? strength.color : 'bg-black/10 dark:bg-white/10'}`}
              />
            ))}
          </div>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Password strength: {strength.label}</p>
        </div>
      ) : null}
    </div>
  );
}
