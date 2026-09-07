function formatDateTime(date: string, time: string): string {
  // date: YYYY-MM-DD, time: HH:mm -> YYYYMMDDTHHmmss (floating local time)
  return `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;
}

export interface IcsEventInput {
  uid: string;
  title: string;
  description?: string;
  location?: string;
  date: string;
  startTime: string;
  endTime: string;
}

export function buildIcsEvent(input: IcsEventInput): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SportConnect//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${input.uid}@sportconnect.demo`,
    `DTSTAMP:${now}`,
    `DTSTART:${formatDateTime(input.date, input.startTime)}`,
    `DTEND:${formatDateTime(input.date, input.endTime)}`,
    `SUMMARY:${escapeIcsText(input.title)}`,
    input.description ? `DESCRIPTION:${escapeIcsText(input.description)}` : '',
    input.location ? `LOCATION:${escapeIcsText(input.location)}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
}

function escapeIcsText(text: string): string {
  return text.replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
}
