import { Response } from 'express';
import { Club } from '../models/Club';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';
import { parseSortOption, buildSortSpec, withOpenNow, parseOptionalNumber } from '../utils/listQuery';
import { isOpenNow } from '../utils/openingHours';

const MAX_OPEN_NOW_SCAN = 500;

export async function listClubs(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { status: 'APPROVED', deletedAt: { $exists: false } };

  if (req.query.sport) filter.sports = req.query.sport;
  if (req.query.search) filter.$text = { $search: String(req.query.search) };
  const minRating = parseOptionalNumber(req.query.minRating);
  if (minRating !== undefined) filter.rating = { $gte: minRating };
  if (req.query.verified === 'true') filter.verified = true;
  if (req.query.priceRange) filter.priceRange = req.query.priceRange;
  if (req.query.indoor === 'true') filter.amenities = 'Indoor';

  const geo = parseGeoQuery(req);
  const sortBy = parseSortOption(req, false);
  const wantsOpenNow = req.query.openNow === 'true';
  // $near dictates its own sort order and can't be combined with .sort(), so
  // a non-distance sort switches to the unordered $geoWithin radius filter.
  const useDistanceOrder = Boolean(geo) && (!sortBy || sortBy === 'distance');

  const countFilter = { ...filter };
  if (geo) {
    filter.location = useDistanceOrder ? buildNearFilter(geo) : buildGeoWithinFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const sortSpec = useDistanceOrder ? undefined : buildSortSpec(sortBy, 'priceRange') || { rating: -1 };

  if (wantsOpenNow) {
    // openingHours isn't natively queryable in Mongo, so scan a bounded pool
    // and filter/paginate in memory. Fine at this data scale; a larger
    // catalog would want a precomputed/cached "openNow" flag instead.
    const pool = await Club.find(filter).sort(sortSpec).limit(MAX_OPEN_NOW_SCAN);
    const openOnes = pool.filter((c) => isOpenNow(c.openingHours as any));
    const total = openOnes.length;
    const page = openOnes.slice(pagination.skip, pagination.skip + pagination.limit).map(withOpenNow);
    return res.json({ success: true, data: page, meta: buildPaginationMeta(total, pagination) });
  }

  const [clubs, total] = await Promise.all([
    Club.find(filter).skip(pagination.skip).limit(pagination.limit).sort(sortSpec),
    Club.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: clubs.map(withOpenNow), meta: buildPaginationMeta(total, pagination) });
}

export async function getClub(req: AuthRequest, res: Response) {
  const club = await Club.findById(req.params.id);
  if (!club || club.deletedAt) throw ApiError.notFound('Club not found');
  res.json({ success: true, data: withOpenNow(club) });
}

export async function createClub(req: AuthRequest, res: Response) {
  const club = await Club.create({ ...req.body, owner: req.user!.userId });
  res.status(201).json({ success: true, data: club });
}

export async function updateClub(req: AuthRequest, res: Response) {
  const club = await Club.findById(req.params.id);
  if (!club) throw ApiError.notFound('Club not found');
  if (club.owner.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot edit this club');
  }
  Object.assign(club, req.body);
  await club.save();
  res.json({ success: true, data: club });
}

export async function deleteClub(req: AuthRequest, res: Response) {
  const club = await Club.findById(req.params.id);
  if (!club) throw ApiError.notFound('Club not found');
  if (club.owner.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot delete this club');
  }
  club.deletedAt = new Date();
  await club.save();
  res.json({ success: true, message: 'Club deleted' });
}
