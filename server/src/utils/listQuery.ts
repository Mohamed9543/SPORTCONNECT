import { Request } from 'express';
import { isOpenNow, OpeningHours } from './openingHours';

export type SortOption = 'distance' | 'rating' | 'price' | 'popularity' | 'relevance' | 'newest';

/**
 * Parses the optional `sort` query param (rating|distance|newest|price).
 * Unknown values are ignored; `price` is only honoured when allowPrice is set
 * (facilities). Falls back to the legacy `sortBy` param when `sort` is absent/invalid.
 */
export function parseSortOption(req: Request, allowPrice = true): SortOption | null {
  const sort = String(req.query.sort || '');
  if (['rating', 'distance', 'newest'].includes(sort) || (sort === 'price' && allowPrice)) return sort as SortOption;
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
    case 'newest':
      return { createdAt: -1 };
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

/** Parses an optional numeric query param; returns undefined when absent or invalid. */
export function parseOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return parseNumberQuery(value);
}
