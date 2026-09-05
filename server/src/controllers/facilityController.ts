import { Response } from 'express';
import { Facility } from '../models/Facility';
import { Slot } from '../models/Slot';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';

export async function listFacilities(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { status: 'APPROVED' };

  if (req.query.sport) filter.sport = req.query.sport;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.search) filter.$text = { $search: String(req.query.search) };

  const geo = parseGeoQuery(req);
  const countFilter = { ...filter };
  if (geo) {
    filter.location = buildNearFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const [facilities, total] = await Promise.all([
    Facility.find(filter).skip(pagination.skip).limit(pagination.limit).sort(geo ? undefined : { rating: -1 }),
    Facility.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: facilities, meta: buildPaginationMeta(total, pagination) });
}

export async function getFacility(req: AuthRequest, res: Response) {
  const facility = await Facility.findById(req.params.id);
  if (!facility) throw ApiError.notFound('Facility not found');
  res.json({ success: true, data: facility });
}

export async function getFacilitySlots(req: AuthRequest, res: Response) {
  const date = String(req.query.date || new Date().toISOString().slice(0, 10));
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
  await facility.deleteOne();
  res.json({ success: true, message: 'Facility deleted' });
}
