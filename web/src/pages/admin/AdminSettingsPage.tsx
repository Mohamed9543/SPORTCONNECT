import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { FeatureFlagItem } from '../../services/resourceService';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';

export function AdminSettingsPage() {
  const { t } = useLanguage();
  const [flags, setFlags] = useState<FeatureFlagItem[]>([]);
  const { toast } = useToast();

  function load() {
    adminService.featureFlags().then(setFlags);
  }

  useEffect(load, []);

  async function toggle(key: string, enabled: boolean) {
    await adminService.setFeatureFlag(key, enabled);
    toast(t(enabled ? 'admin.settings.toastEnabled' : 'admin.settings.toastDisabled', { key }));
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.settings.title')}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('admin.settings.subtitle')}</p>
      </div>

      <div className="card divide-y divide-[var(--color-border)]">
        {flags.map((f) => (
          <div key={f.key} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-semibold text-[var(--color-text)]">{f.key}</p>
              {f.description && <p className="text-sm text-[var(--color-text-secondary)]">{f.description}</p>}
            </div>
            <button
              onClick={() => toggle(f.key, !f.enabled)}
              aria-pressed={f.enabled}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                f.enabled ? 'bg-[var(--color-primary)]' : 'bg-black/15 dark:bg-white/15'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                  f.enabled ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
