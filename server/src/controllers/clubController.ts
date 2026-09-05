import { Response } from 'express';
import { Club } from '../models/Club';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';

export async function listClubs(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { status: 'APPROVED' };

  if (req.query.sport) filter.sports = req.query.sport;
  if (req.query.search) filter.$text = { $search: String(req.query.search) };

  const geo = parseGeoQuery(req);
  const countFilter = { ...filter };
  if (geo) {
    filter.location = buildNearFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const [clubs, total] = await Promise.all([
    Club.find(filter).skip(pagination.skip).limit(pagination.limit).sort(geo ? undefined : { rating: -1 }),
    Club.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: clubs, meta: buildPaginationMeta(total, pagination) });
}

export async function getClub(req: AuthRequest, res: Response) {
  const club = await Club.findById(req.params.id);
  if (!club) throw ApiError.notFound('Club not found');
  res.json({ success: true, data: club });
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
  await club.deleteOne();
  res.json({ success: true, message: 'Club deleted' });
}
