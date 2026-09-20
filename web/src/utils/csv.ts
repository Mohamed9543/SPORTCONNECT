export type CsvValue = string | number | boolean | Date | null | undefined | unknown[] | Record<string, unknown>;

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => CsvValue;
}

function formatCell(value: CsvValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join('; ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function escapeCell(text: string): string {
  // Quote when the cell has a delimiter, quote or newline; double any quotes.
  if (/[",\n\r;]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

/** Builds a CSV string. Cells starting with = + - @ are prefixed with ' to block spreadsheet formula injection. */
export function toCSV<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const safe = (text: string) => (/^[=+\-@]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text);
  const lines = [columns.map((c) => escapeCell(c.header)).join(',')];
  for (const row of rows) {
    lines.push(columns.map((c) => escapeCell(safe(formatCell(c.value(row))))).join(','));
  }
  return lines.join('\r\n');
}

export function csvFileName(resource: string, date = new Date()): string {
  return `sportconnect-${resource}-${date.toISOString().slice(0, 10)}.csv`;
}

/** Downloads rows as a UTF-8 CSV (with BOM so Excel reads accents correctly). */
export function exportToCSV<T>(resource: string, rows: T[], columns: CsvColumn<T>[]): void {
  const blob = new Blob(['﻿', toCSV(rows, columns)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = csvFileName(resource);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
