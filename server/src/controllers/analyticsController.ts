import { Response } from 'express';
import { User } from '../models/User';
import { Reservation } from '../models/Reservation';
import { Activity } from '../models/Activity';
import { AuthRequest } from '../middleware/auth';

export async function getAnalytics(_req: AuthRequest, res: Response) {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const [dau, mau, newUsersThisWeek, totalUsers, totalReservations, cancelledReservations, totalActivities, activeThisWeek, activeLastWeek] =
    await Promise.all([
      User.countDocuments({ lastActiveAt: { $gte: startOfDay } }),
      User.countDocuments({ lastActiveAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.countDocuments(),
      Reservation.countDocuments(),
      Reservation.countDocuments({ status: 'CANCELLED' }),
      Activity.countDocuments(),
      User.countDocuments({ lastActiveAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ lastActiveAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } }),
    ]);

  // Week-over-week retention: of the users active in the prior 7-day window,
  // what fraction were active again in the most recent 7-day window.
  const retainedFromLastWeek = await User.countDocuments({
    lastActiveAt: { $gte: sevenDaysAgo },
    createdAt: { $lt: sevenDaysAgo },
  });
  const retentionRate = activeLastWeek > 0 ? Math.round((retainedFromLastWeek / activeLastWeek) * 100) : 0;
  const cancellationRate = totalReservations > 0 ? Math.round((cancelledReservations / totalReservations) * 100) : 0;

  res.json({
    success: true,
    data: {
      dau,
      mau,
      newUsersThisWeek,
      totalUsers,
      totalReservations,
      totalActivities,
      activeThisWeek,
      retentionRate,
      cancellationRate,
    },
  });
}
