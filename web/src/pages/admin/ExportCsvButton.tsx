import { Download } from 'lucide-react';
import { exportToCSV } from '../../utils/csv';
import type { CsvColumn } from '../../utils/csv';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';

interface Props<T> {
  resource: string;
  rows: T[];
  columns: CsvColumn<T>[];
}

/** Exports the rows currently shown on screen as a CSV file. */
export function ExportCsvButton<T>({ resource, rows, columns }: Props<T>) {
  const { toast } = useToast();
  const { t } = useLanguage();

  function handleExport() {
    exportToCSV(resource, rows, columns);
    toast(t('admin.common.exportDone'));
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={rows.length === 0}
      className="btn-secondary inline-flex items-center gap-2"
    >
      <Download size={16} aria-hidden="true" />
      {t('admin.common.exportCsv')}
    </button>
  );
}
