import { Request } from 'express';
import { isOpenNow, OpeningHours } from './openingHours';

export type SortOption = 'distance' | 'rating' | 'price' | 'popularity' | 'relevance';

export function parseSortOption(req: Request): SortOption | null {
  const value = String(req.query.sortBy || '');
  if (['distance', 'rating', 'price', 'popularity', 'relevance'].includes(value)) return value as SortOption;
  return null;
}

/**
 * Builds a Mongoose sort spec for non-geo sort options. 'distance' is handled
 * separately by $near (which already sorts by proximity) and 'relevance' by
 * the text-search score, so both fall through to null here.
 */
export function buildSortSpec(
  sortBy: SortOption | null,
  priceField: 'priceRange' | 'pricePerHour',
): Record<string, 1 | -1> | null {
  switch (sortBy) {
    case 'rating':
      return { rating: -1 };
    case 'price':
      return priceField === 'pricePerHour' ? { pricePerHour: 1 } : { priceRange: 1 };
    case 'popularity':
      return { reviewCount: -1 };
    default:
      return null;
  }
}

export function withOpenNow<T extends { openingHours?: OpeningHours }>(doc: T): T & { isOpenNow: boolean } {
  const plain = typeof (doc as any).toObject === 'function' ? (doc as any).toObject() : doc;
  return { ...plain, isOpenNow: isOpenNow(plain.openingHours) };
}

export function parseNumberQuery(value: unknown): number | undefined {
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}
