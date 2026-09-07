const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export interface DayHours {
  open: string;
  close: string;
}

export type OpeningHours = Record<string, DayHours | null | undefined>;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Computes whether a venue is open right now based on its weekly openingHours
 * map. Uses the server's local time/timezone — acceptable for a single-region
 * demo deployment, but a multi-timezone production rollout would need each
 * venue to carry an explicit IANA timezone.
 */
export function isOpenNow(openingHours: OpeningHours | undefined, at: Date = new Date()): boolean {
  if (!openingHours) return false;
  const today = DAY_NAMES[at.getDay()];
  const hours = openingHours[today];
  if (!hours || !hours.open || !hours.close) return false;

  const nowMinutes = at.getHours() * 60 + at.getMinutes();
  const openMinutes = toMinutes(hours.open);
  const closeMinutes = toMinutes(hours.close);

  if (closeMinutes > openMinutes) {
    return nowMinutes >= openMinutes && nowMinutes < closeMinutes;
  }
  // Overnight venues (close time past midnight), e.g. 20:00 - 02:00.
  return nowMinutes >= openMinutes || nowMinutes < closeMinutes;
}
