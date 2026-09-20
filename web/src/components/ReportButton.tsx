import { useState } from 'react';
import type { FormEvent } from 'react';
import { reportsService } from '../services/resourceService';
import { getApiErrorMessage } from '../services/api';
import { Flag } from 'lucide-react';

interface Props {
  targetType: 'User' | 'Club' | 'Facility' | 'Activity' | 'Event' | 'Message' | 'Review';
  targetId: string;
}

const REASONS = ['Inappropriate content', 'Spam', 'Fraud or scam', 'Harassment', 'Other'];

export function ReportButton({ targetType, targetId }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await reportsService.create({ targetType, targetId, reason, description });
      setDone(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="text-xs font-medium text-[var(--color-text-secondary)] underline">
        <Flag className="mr-1 inline h-3.5 w-3.5 align-text-bottom" aria-hidden="true" />Report
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="card w-full max-w-sm p-6">
            {done ? (
              <>
                <p className="font-semibold text-[var(--color-text)]">Thanks — we've received your report.</p>
                <button onClick={() => setOpen(false)} className="btn-secondary mt-4 w-full">
                  Close
                </button>
              </>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <h2 className="font-bold text-[var(--color-text)]">Report this {targetType.toLowerCase()}</h2>
                <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
                  {REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="More details (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setOpen(false)} className="btn-secondary flex-1">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary flex-1">
                    Submit
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
