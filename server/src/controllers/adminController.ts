import { Response } from 'express';
import { User } from '../models/User';
import { Club } from '../models/Club';
import { Facility } from '../models/Facility';
import { Activity } from '../models/Activity';
import { Reservation } from '../models/Reservation';
import { Event } from '../models/Event';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';

export async function getDashboardStats(_req: AuthRequest, res: Response) {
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
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    Reservation.aggregate([
      { $group: { _id: '$date', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 30 },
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
  const { suspended } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  user.isSuspended = Boolean(suspended);
  await user.save();
  res.json({ success: true, data: user });
}

export async function deleteUser(req: AuthRequest, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
}

async function moderateStatus(Model: any, id: string, status: string) {
  const doc = await Model.findById(id);
  if (!doc) throw ApiError.notFound('Resource not found');
  doc.status = status;
  await doc.save();
  return doc;
}

export async function moderateClub(req: AuthRequest, res: Response) {
  const club = await moderateStatus(Club, req.params.id, req.body.status);
  res.json({ success: true, data: club });
}

export async function moderateFacility(req: AuthRequest, res: Response) {
  const facility = await moderateStatus(Facility, req.params.id, req.body.status);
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
  await activity.deleteOne();
  res.json({ success: true, message: 'Activity removed' });
}
