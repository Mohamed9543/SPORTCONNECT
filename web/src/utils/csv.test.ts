import { describe, it, expect } from 'vitest';
import { toCSV, csvFileName } from './csv';
import type { CsvColumn, CsvValue } from './csv';

describe('toCSV', () => {
  type Row = { n?: CsvValue; t?: string[] };
  const cols: CsvColumn<Row>[] = [
    { header: 'Name', value: (r) => r.n },
    { header: 'Tags', value: (r) => r.t },
  ];

  it('quotes commas, quotes and newlines and keeps accents', () => {
    const csv = toCSV([{ n: 'Café, "Tunis"\nnord' }], [cols[0]]);
    expect(csv).toBe('Name\r\n"Café, ""Tunis""\nnord"');
  });

  it('renders null as empty and arrays joined', () => {
    const csv = toCSV([{ n: null, t: ['a', 'b'] }], cols);
    expect(csv.split('\r\n')[1]).toBe(',a; b'.replace('a; b', '"a; b"'));
  });

  it('neutralises spreadsheet formula injection but leaves negative numbers alone', () => {
    expect(toCSV([{ n: '=SUM(A1)' }], [cols[0]]).split('\r\n')[1]).toBe("'=SUM(A1)");
    expect(toCSV([{ n: -5 }], [cols[0]]).split('\r\n')[1]).toBe('-5');
  });
});

describe('csvFileName', () => {
  it('follows the sportconnect-<resource>-<date>.csv convention', () => {
    expect(csvFileName('users', new Date('2026-09-20T10:00:00Z'))).toBe('sportconnect-users-2026-09-20.csv');
  });
});
