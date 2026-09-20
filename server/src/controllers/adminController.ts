import { Response } from 'express';
import { Types } from 'mongoose';
import { User } from '../models/User';
import { Club } from '../models/Club';
import { Facility } from '../models/Facility';
import { Activity } from '../models/Activity';
import { Reservation } from '../models/Reservation';
import { Event } from '../models/Event';
import { Review } from '../models/Review';
import { AuditLog } from '../models/AuditLog';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { logAudit } from '../services/auditService';

const RANGE_TO_DAYS: Record<string, number> = { today: 1, '7d': 7, '30d': 30, '3m': 90, '12m': 365 };

export async function getDashboardStats(req: AuthRequest, res: Response) {
  const range = String(req.query.range || '30d');
  const days = RANGE_TO_DAYS[range] || 30;
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [users, clubs, facilities, activities, reservations, events, revenueAgg] = await Promise.all([
    User.countDocuments(),
    Club.countDocuments(),
    Facility.countDocuments(),
    Activity.countDocuments(),
    Reservation.countDocuments(),
    Event.countDocuments(),
    Reservation.aggregate([
      { $match: { paymentStatus: 'DEMO_PAID' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]),
  ]);

  const revenue = revenueAgg[0]?.total || 0;

  const [usersGrowth, bookingsPerDay, popularSports, activeCities] = await Promise.all([
    User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 60 },
    ]),
    Reservation.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$date', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 60 },
    ]),
    Activity.aggregate([{ $group: { _id: '$sport', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    Club.aggregate([{ $group: { _id: '$address', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
  ]);

  res.json({
    success: true,
    data: {
      totals: { users, clubs, facilities, activities, reservations, events, revenue },
      charts: { usersGrowth, bookingsPerDay, popularSports, activeCities },
    },
  });
}

export async function listUsers(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = {};
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }];
  }
  if (req.query.role) filter.role = req.query.role;

  const [users, total] = await Promise.all([
    User.find(filter).skip(pagination.skip).limit(pagination.limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data: users, meta: buildPaginationMeta(total, pagination) });
}

export async function setUserSuspension(req: AuthRequest, res: Response) {
  const { suspended, reason } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  user.isSuspended = Boolean(suspended);
  user.suspensionReason = suspended ? String(reason || '') : '';
  await user.save();
  await logAudit(
    req.user!.userId,
    suspended ? 'user.suspend' : 'user.reactivate',
    { type: 'User', id: user._id.toString() },
    suspended ? { reason: user.suspensionReason } : undefined,
  );
  res.json({ success: true, data: user });
}

export async function deleteUser(req: AuthRequest, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  await user.deleteOne();
  await logAudit(req.user!.userId, 'user.delete', { type: 'User', id: user._id.toString() }, { email: user.email });
  res.json({ success: true, message: 'User deleted' });
}

async function moderateStatus(Model: any, id: string, status: string) {
  const doc = await Model.findById(id);
  if (!doc) throw ApiError.notFound('Resource not found');
  doc.status = status;
  await doc.save();
  return doc;
}

export async function listAdminClubs(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  // Deliberately not filtered by status/deletedAt like the public /clubs
  // endpoint - an admin needs to see PENDING/REJECTED/SUSPENDED clubs too
  // in order to moderate them.
  const filter: Record<string, unknown> = {};
  if (req.query.search) filter.name = new RegExp(String(req.query.search), 'i');
  if (req.query.status) filter.status = req.query.status;

  const [clubs, total] = await Promise.all([
    Club.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Club.countDocuments(filter),
  ]);
  res.json({ success: true, data: clubs, meta: buildPaginationMeta(total, pagination) });
}

export async function listAdminFacilities(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = {};
  if (req.query.search) filter.name = new RegExp(String(req.query.search), 'i');
  if (req.query.status) filter.status = req.query.status;

  const [facilities, total] = await Promise.all([
    Facility.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Facility.countDocuments(filter),
  ]);
  res.json({ success: true, data: facilities, meta: buildPaginationMeta(total, pagination) });
}

export async function moderateClub(req: AuthRequest, res: Response) {
  const club = await moderateStatus(Club, req.params.id, req.body.status);
  await logAudit(req.user!.userId, 'club.moderate', { type: 'Club', id: club._id.toString() }, { status: req.body.status });
  res.json({ success: true, data: club });
}

export async function moderateFacility(req: AuthRequest, res: Response) {
  const facility = await moderateStatus(Facility, req.params.id, req.body.status);
  await logAudit(req.user!.userId, 'facility.moderate', { type: 'Facility', id: facility._id.toString() }, { status: req.body.status });
  res.json({ success: true, data: facility });
}

export async function setClubVerified(req: AuthRequest, res: Response) {
  const club = await Club.findById(req.params.id);
  if (!club) throw ApiError.notFound('Club not found');
  club.verified = Boolean(req.body.verified);
  await club.save();
  await logAudit(req.user!.userId, 'club.verify', { type: 'Club', id: club._id.toString() }, { verified: club.verified });
  res.json({ success: true, data: club });
}

export async function setFacilityVerified(req: AuthRequest, res: Response) {
  const facility = await Facility.findById(req.params.id);
  if (!facility) throw ApiError.notFound('Facility not found');
  facility.verified = Boolean(req.body.verified);
  await facility.save();
  await logAudit(req.user!.userId, 'facility.verify', { type: 'Facility', id: facility._id.toString() }, {
    verified: facility.verified,
  });
  res.json({ success: true, data: facility });
}

export async function listAdminActivities(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const [activities, total] = await Promise.all([
    Activity.find()
      .populate('organizer', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Activity.countDocuments(),
  ]);
  res.json({ success: true, data: activities, meta: buildPaginationMeta(total, pagination) });
}

export async function deleteAdminActivity(req: AuthRequest, res: Response) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw ApiError.notFound('Activity not found');
  activity.deletedAt = new Date();
  await activity.save();
  await logAudit(req.user!.userId, 'activity.delete', { type: 'Activity', id: activity._id.toString() }, { title: activity.title });
  res.json({ success: true, message: 'Activity removed' });
}

export async function listAdminReviews(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const [reviews, total] = await Promise.all([
    Review.find()
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Review.countDocuments(),
  ]);
  res.json({ success: true, data: reviews, meta: buildPaginationMeta(total, pagination) });
}

export async function deleteAdminReview(req: AuthRequest, res: Response) {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  await review.deleteOne();
  await logAudit(req.user!.userId, 'review.delete', { type: 'Review', id: review._id.toString() });
  res.json({ success: true, message: 'Review removed' });
}

export async function listAdminReservations(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;

  if (req.query.search) {
    const regex = new RegExp(String(req.query.search), 'i');
    const [matchingUsers, matchingFacilities] = await Promise.all([
      User.find({ $or: [{ firstName: regex }, { lastName: regex }, { email: regex }] }).select('_id'),
      Facility.find({ name: regex }).select('_id'),
    ]);
    filter.$or = [
      { bookingCode: regex },
      { user: { $in: matchingUsers.map((u) => u._id) } },
      { facility: { $in: matchingFacilities.map((f) => f._id) } },
    ];
  }

  const [reservations, total] = await Promise.all([
    Reservation.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('facility', 'name')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Reservation.countDocuments(filter),
  ]);
  res.json({ success: true, data: reservations, meta: buildPaginationMeta(total, pagination) });
}

export async function listAuditLogs(req: AuthRequest, res: Response) {
  const pagination = getPagination(req, 30, 100);
  const filter: Record<string, unknown> = {};

  if (typeof req.query.action === 'string' && req.query.action.trim()) {
    filter.action = { $regex: escapeRegex(req.query.action.trim()), $options: 'i' };
  }

  if (typeof req.query.actor === 'string' && req.query.actor.trim()) {
    const actor = req.query.actor.trim();
    if (Types.ObjectId.isValid(actor) && /^[a-f0-9]{24}$/i.test(actor)) {
      filter.actor = new Types.ObjectId(actor);
    } else {
      const ids = await User.distinct('_id', { email: { $regex: escapeRegex(actor), $options: 'i' } });
      filter.actor = { $in: ids };
    }
  }

  const range: Record<string, Date> = {};
  const from = parseDateBound(req.query.from, false);
  const to = parseDateBound(req.query.to, true);
  if (from) range.$gte = from;
  if (to) range.$lte = to;
  if (Object.keys(range).length) filter.createdAt = range;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    AuditLog.countDocuments(filter),
  ]);
  res.json({ success: true, data: logs, meta: buildPaginationMeta(total, pagination) });
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Date-only values (YYYY-MM-DD) are treated as inclusive whole days (UTC).
function parseDateBound(value: unknown, isEnd: boolean): Date | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const v = value.trim();
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(v);
  const d = new Date(dateOnly ? `${v}T${isEnd ? '23:59:59.999' : '00:00:00.000'}Z` : v);
  return Number.isNaN(d.getTime()) ? null : d;
}
