import { Response } from 'express';
import { Event } from '../models/Event';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';

export async function listEvents(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = {};
  if (req.query.sport) filter.sport = req.query.sport;

  const geo = parseGeoQuery(req);
  const countFilter = { ...filter };
  if (geo) {
    filter.location = buildNearFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const [events, total] = await Promise.all([
    Event.find(filter).skip(pagination.skip).limit(pagination.limit).sort(geo ? undefined : { date: 1 }),
    Event.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: events, meta: buildPaginationMeta(total, pagination) });
}

export async function getEvent(req: AuthRequest, res: Response) {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');
  res.json({ success: true, data: event });
}

export async function createEvent(req: AuthRequest, res: Response) {
  const event = await Event.create({ ...req.body, organizer: req.user!.userId });
  res.status(201).json({ success: true, data: event });
}

export async function updateEvent(req: AuthRequest, res: Response) {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');
  if (event.organizer.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot edit this event');
  }
  Object.assign(event, req.body);
  await event.save();
  res.json({ success: true, data: event });
}

export async function deleteEvent(req: AuthRequest, res: Response) {
  const event = await Event.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found');
  if (event.organizer.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot delete this event');
  }
  await event.deleteOne();
  res.json({ success: true, message: 'Event deleted' });
}
