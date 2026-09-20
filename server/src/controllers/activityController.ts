import { Response } from 'express';
import { Activity } from '../models/Activity';
import { Facility } from '../models/Facility';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { parseGeoQuery, buildNearFilter, buildGeoWithinFilter } from '../utils/geo';
import { evaluateBadgesForUser, awardPoints } from '../services/gamificationService';

export async function listActivities(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { status: { $in: ['OPEN', 'FULL'] }, deletedAt: { $exists: false } };

  if (req.query.sport) filter.sport = req.query.sport;
  if (req.query.skillLevel) filter.skillLevel = req.query.skillLevel;
  if (req.query.date) filter.date = req.query.date;

  // Activities have no rating/price-range of their own; "verified" means the
  // activity is hosted at a verified facility.
  if (req.query.verified === 'true') {
    const verifiedIds = await Facility.distinct('_id', { verified: true, deletedAt: { $exists: false } });
    filter.facility = { $in: verifiedIds };
  }

  const geo = parseGeoQuery(req);
  const sortNewest = req.query.sort === 'newest';
  const useDistanceOrder = Boolean(geo) && !sortNewest;
  const countFilter = { ...filter };
  if (geo) {
    filter.location = useDistanceOrder ? buildNearFilter(geo) : buildGeoWithinFilter(geo);
    countFilter.location = buildGeoWithinFilter(geo);
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('organizer', 'firstName lastName avatar')
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort(sortNewest ? { createdAt: -1 } : useDistanceOrder ? undefined : { date: 1 }),
    Activity.countDocuments(countFilter),
  ]);

  res.json({ success: true, data: activities, meta: buildPaginationMeta(total, pagination) });
}

export async function listMyActivities(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const activities = await Activity.find({
    deletedAt: { $exists: false },
    $or: [{ organizer: userId }, { participants: userId }],
  })
    .populate('organizer', 'firstName lastName avatar')
    .sort({ date: -1 });
  res.json({ success: true, data: activities });
}

export async function getActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id).populate('organizer', 'firstName lastName avatar');
  if (!activity || activity.deletedAt) throw ApiError.notFound('Activity not found');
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
  activity.deletedAt = new Date();
  await activity.save();
  res.json({ success: true, message: 'Activity deleted' });
}

export async function joinActivity(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;

  // Atomic: the participants-not-containing-user and under-capacity checks
  // are evaluated by MongoDB as part of the same operation as the $push, so
  // two simultaneous joins can't both slip in past a capacity check that was
  // only true for a moment (the same class of bug fixed in reservations).
  const activity = await Activity.findOneAndUpdate(
    {
      _id: req.params.id,
      participants: { $ne: userId },
      $expr: { $lt: [{ $size: '$participants' }, '$maxParticipants'] },
    },
    { $push: { participants: userId } },
    { new: true },
  );

  if (!activity) {
    const existing = await Activity.findById(req.params.id);
    if (!existing) throw ApiError.notFound('Activity not found');
    if (existing.participants.some((p) => p.toString() === userId)) {
      throw ApiError.conflict('You already joined this activity');
    }
    throw ApiError.conflict('This activity is full');
  }

  if (activity.participants.length >= activity.maxParticipants && activity.status !== 'FULL') {
    activity.status = 'FULL';
    await activity.save();
    await Notification.create({
      user: activity.organizer,
      type: 'ACTIVITY_FULL',
      title: 'Your activity is full',
      body: `${activity.title} has reached its max participants.`,
    });
  }

  await awardPoints(userId, 5);
  evaluateBadgesForUser(userId).catch(() => undefined);

  res.json({ success: true, data: activity });
}

export async function leaveActivity(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;

  const activity = await Activity.findOneAndUpdate(
    { _id: req.params.id, participants: userId },
    { $pull: { participants: userId } },
    { new: true },
  );

  if (!activity) {
    const existing = await Activity.findById(req.params.id);
    if (!existing) throw ApiError.notFound('Activity not found');
    throw ApiError.badRequest('You are not part of this activity');
  }

  if (activity.status === 'FULL' && activity.participants.length < activity.maxParticipants) {
    activity.status = 'OPEN';
    await activity.save();
  }

  res.json({ success: true, data: activity });
}
