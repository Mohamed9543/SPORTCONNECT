import { useState } from 'react';
import type { FormEvent } from 'react';
import { activitiesService } from '../services/resourceService';
import { getApiErrorMessage } from '../services/api';
import { useLocation } from '../contexts/LocationContext';
import type { Activity } from '../types';
import { SPORTS } from '../theme/sports';
import { X } from 'lucide-react';

interface Props {
  onClose: () => void;
  onCreated: (activity: Activity) => void;
}

export function CreateActivityModal({ onClose, onCreated }: Props) {
  const { coords } = useLocation();
  const [form, setForm] = useState({
    title: '',
    sport: SPORTS[0],
    date: new Date().toISOString().slice(0, 10),
    startTime: '18:00',
    endTime: '19:00',
    maxParticipants: 10,
    address: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const activity = await activitiesService.create({
        ...form,
        location: { type: 'Point', coordinates: [coords.lng, coords.lat] },
      });
      onCreated(activity);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
      <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-text)]">Create activity</h2>
          <button onClick={onClose} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-secondary)]" aria-label="Close">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Title</label>
            <input required className="input" value={form.title} onChange={(e) => update('title', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Sport</label>
              <select className="input" value={form.sport} onChange={(e) => update('sport', e.target.value)}>
                {SPORTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Max participants</label>
              <input
                type="number"
                min={1}
                className="input"
                value={form.maxParticipants}
                onChange={(e) => update('maxParticipants', Number(e.target.value))}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Date</label>
              <input
                type="date"
                required
                className="input"
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Start</label>
              <input
                type="time"
                required
                className="input"
                value={form.startTime}
                onChange={(e) => update('startTime', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">End</label>
              <input
                type="time"
                required
                className="input"
                value={form.endTime}
                onChange={(e) => update('endTime', e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Address</label>
            <input className="input" value={form.address} onChange={(e) => update('address', e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">Description</label>
            <textarea
              className="input"
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
