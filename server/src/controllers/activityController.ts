import { Response } from 'express';
import { Activity } from '../models/Activity';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';

export async function listActivities(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { status: { $in: ['OPEN', 'FULL'] } };

  if (req.query.sport) filter.sport = req.query.sport;
  if (req.query.skillLevel) filter.skillLevel = req.query.skillLevel;
  if (req.query.date) filter.date = req.query.date;

  const geo = parseGeoQuery(req);
  const countFilter = { ...filter };
  if (geo) {
    filter.location = buildNearFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('organizer', 'firstName lastName avatar')
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort(geo ? undefined : { date: 1 }),
    Activity.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: activities, meta: buildPaginationMeta(total, pagination) });
}

export async function getActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id).populate('organizer', 'firstName lastName avatar');
  if (!activity) throw ApiError.notFound('Activity not found');
  res.json({ success: true, data: activity });
}

export async function createActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.create({
    ...req.body,
    organizer: req.user!.userId,
    participants: [req.user!.userId],
  });
  res.status(201).json({ success: true, data: activity });
}

export async function updateActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw ApiError.notFound('Activity not found');
  if (activity.organizer.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot edit this activity');
  }
  Object.assign(activity, req.body);
  await activity.save();
  res.json({ success: true, data: activity });
}

export async function deleteActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw ApiError.notFound('Activity not found');
  if (activity.organizer.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot delete this activity');
  }
  await activity.deleteOne();
  res.json({ success: true, message: 'Activity deleted' });
}

export async function joinActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw ApiError.notFound('Activity not found');

  const userId = req.user!.userId;
  if (activity.participants.some((p) => p.toString() === userId)) {
    throw ApiError.conflict('You already joined this activity');
  }
  if (activity.participants.length >= activity.maxParticipants) {
    throw ApiError.conflict('This activity is full');
  }

  activity.participants.push(userId as any);
  if (activity.participants.length >= activity.maxParticipants) {
    activity.status = 'FULL';
    await Notification.create({
      user: activity.organizer,
      type: 'ACTIVITY_FULL',
      title: 'Your activity is full',
      body: `${activity.title} has reached its max participants.`,
    });
  }
  await activity.save();

  res.json({ success: true, data: activity });
}

export async function leaveActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw ApiError.notFound('Activity not found');

  const userId = req.user!.userId;
  if (!activity.participants.some((p) => p.toString() === userId)) {
    throw ApiError.badRequest('You are not part of this activity');
  }

  activity.participants = activity.participants.filter((p) => p.toString() !== userId) as any;
  if (activity.status === 'FULL') activity.status = 'OPEN';
  await activity.save();

  res.json({ success: true, data: activity });
}
