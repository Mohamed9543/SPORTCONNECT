import { Response } from 'express';
import { Facility } from '../models/Facility';
import { Slot } from '../models/Slot';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';
import { parseSortOption, buildSortSpec, withOpenNow, parseOptionalNumber } from '../utils/listQuery';
import { isOpenNow } from '../utils/openingHours';

const MAX_OPEN_NOW_SCAN = 500;

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

async function isAvailableNow(facilityId: string): Promise<boolean> {
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const slot = await Slot.findOne({
    facility: facilityId,
    date: todayStr(),
    status: 'AVAILABLE',
    startTime: { $lte: hhmm },
    endTime: { $gt: hhmm },
  });
  return Boolean(slot);
}

export async function listFacilities(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { status: 'APPROVED', deletedAt: { $exists: false } };

  if (req.query.sport) filter.sport = req.query.sport;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.search) filter.$text = { $search: String(req.query.search) };
  const minRating = parseOptionalNumber(req.query.minRating);
  if (minRating !== undefined) filter.rating = { $gte: minRating };
  const maxPrice = parseOptionalNumber(req.query.maxPrice ?? req.query.priceMax);
  if (maxPrice !== undefined) filter.pricePerHour = { $lte: maxPrice };
  if (req.query.verified === 'true') filter.verified = true;
  if (req.query.indoor === 'true') filter.amenities = 'Indoor';

  if (req.query.availableToday === 'true') {
    const availableFacilityIds = await Slot.distinct('facility', { date: todayStr(), status: 'AVAILABLE' });
    filter._id = { $in: availableFacilityIds };
  }

  const geo = parseGeoQuery(req);
  const sortBy = parseSortOption(req);
  const wantsOpenNow = req.query.openNow === 'true';
  const useDistanceOrder = Boolean(geo) && (!sortBy || sortBy === 'distance');

  const countFilter = { ...filter };
  if (geo) {
    filter.location = useDistanceOrder ? buildNearFilter(geo) : buildGeoWithinFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const sortSpec = useDistanceOrder ? undefined : buildSortSpec(sortBy, 'pricePerHour') || { rating: -1 };

  if (wantsOpenNow) {
    const pool = await Facility.find(filter).sort(sortSpec).limit(MAX_OPEN_NOW_SCAN);
    const openOnes = pool.filter((f) => isOpenNow(f.openingHours as any));
    const total = openOnes.length;
    const page = openOnes.slice(pagination.skip, pagination.skip + pagination.limit).map(withOpenNow);
    return res.json({ success: true, data: page, meta: buildPaginationMeta(total, pagination) });
  }

  const [facilities, total] = await Promise.all([
    Facility.find(filter).skip(pagination.skip).limit(pagination.limit).sort(sortSpec),
    Facility.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: facilities.map(withOpenNow), meta: buildPaginationMeta(total, pagination) });
}

export async function getFacility(req: AuthRequest, res: Response) {
  const facility = await Facility.findById(req.params.id);
  if (!facility || facility.deletedAt) throw ApiError.notFound('Facility not found');
  const availableNow = await isAvailableNow(facility._id.toString());
  res.json({ success: true, data: { ...withOpenNow(facility), isAvailableNow: availableNow } });
}

export async function getFacilitySlots(req: AuthRequest, res: Response) {
  const date = String(req.query.date || todayStr());
  const slots = await Slot.find({ facility: req.params.id, date }).sort({ startTime: 1 });
  res.json({ success: true, data: slots });
}

export async function createFacility(req: AuthRequest, res: Response) {
  const facility = await Facility.create({ ...req.body, owner: req.user!.userId });
  res.status(201).json({ success: true, data: facility });
}

export async function updateFacility(req: AuthRequest, res: Response) {
  const facility = await Facility.findById(req.params.id);
  if (!facility) throw ApiError.notFound('Facility not found');
  if (facility.owner.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot edit this facility');
  }
  Object.assign(facility, req.body);
  await facility.save();
  res.json({ success: true, data: facility });
}

export async function deleteFacility(req: AuthRequest, res: Response) {
  const facility = await Facility.findById(req.params.id);
  if (!facility) throw ApiError.notFound('Facility not found');
  if (facility.owner.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot delete this facility');
  }
  facility.deletedAt = new Date();
  await facility.save();
  res.json({ success: true, message: 'Facility deleted' });
}
