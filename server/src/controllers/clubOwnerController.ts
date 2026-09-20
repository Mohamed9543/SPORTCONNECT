import { Response } from 'express';
import { Club } from '../models/Club';
import { Facility } from '../models/Facility';
import { Reservation } from '../models/Reservation';
import { Review } from '../models/Review';
import { AuthRequest } from '../middleware/auth';

export async function listMyClubs(req: AuthRequest, res: Response) {
  const clubs = await Club.find({ owner: req.user!.userId }).sort({ createdAt: -1 });
  res.json({ success: true, data: clubs });
}

export async function listMyFacilities(req: AuthRequest, res: Response) {
  const facilities = await Facility.find({ owner: req.user!.userId }).sort({ createdAt: -1 });
  res.json({ success: true, data: facilities });
}

export async function listMyReservations(req: AuthRequest, res: Response) {
  const myFacilityIds = await Facility.distinct('_id', { owner: req.user!.userId });
  const reservations = await Reservation.find({ facility: { $in: myFacilityIds } })
    .populate('facility', 'name')
    .populate('user', 'firstName lastName email')
    .sort({ date: -1, startTime: -1 })
    .limit(200);
  res.json({ success: true, data: reservations });
}

export async function getMyDashboard(req: AuthRequest, res: Response) {
  const ownerId = req.user!.userId;
  const myFacilityIds = await Facility.distinct('_id', { owner: ownerId });
  const myClubIds = await Club.distinct('_id', { owner: ownerId });

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29));
  const activeMine = { facility: { $in: myFacilityIds }, status: { $ne: 'CANCELLED' } };
  const myTargetIds = [...myFacilityIds, ...myClubIds];

  const [
    reservationCount,
    revenueAgg,
    avgRatingAgg,
    facilities,
    popularFacilities,
    monthlyAgg,
    dailyAgg,
    recentRes,
    recentRev,
  ] = await Promise.all([
    Reservation.countDocuments({ facility: { $in: myFacilityIds }, status: { $ne: 'CANCELLED' } }),
    Reservation.aggregate([
      { $match: { facility: { $in: myFacilityIds }, status: { $ne: 'CANCELLED' } } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]),
    Review.aggregate([
      { $match: { targetType: 'Facility', targetId: { $in: myFacilityIds } } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]),
    Facility.find({ owner: ownerId }).select('name capacity rating reviewCount'),
    Reservation.aggregate([
      { $match: { facility: { $in: myFacilityIds }, status: { $ne: 'CANCELLED' } } },
      { $group: { _id: '$facility', bookings: { $sum: 1 } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
    ]),
    Reservation.aggregate([
      { $match: { ...activeMine, createdAt: { $gte: monthStart } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'UTC' } }, revenue: { $sum: '$price' } } },
    ]),
    Reservation.aggregate([
      { $match: { ...activeMine, createdAt: { $gte: dayStart } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } }, count: { $sum: 1 } } },
    ]),
    Reservation.find({ facility: { $in: myFacilityIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'firstName lastName')
      .populate('facility', 'name'),
    Review.find({ targetType: { $in: ['Facility', 'Club'] }, targetId: { $in: myTargetIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'firstName lastName'),
  ]);

  const revenueMap = new Map<string, number>(monthlyAgg.map((m: any) => [m._id, m.revenue]));
  const revenueByMonth = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)).toISOString().slice(0, 7);
    return { month, revenue: revenueMap.get(month) || 0 };
  });
  const dayMap = new Map<string, number>(dailyAgg.map((d: any) => [d._id, d.count]));
  const bookingsByDay = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29 + i))
      .toISOString()
      .slice(0, 10);
    return { date, count: dayMap.get(date) || 0 };
  });
  const person = (u: any) => (u && u.firstName !== undefined ? { firstName: u.firstName, lastName: u.lastName } : null);
  const recentReservations = recentRes.map((r: any) => ({
    _id: r._id,
    bookingCode: r.bookingCode,
    status: r.status,
    date: r.date,
    totalPrice: r.price,
    user: person(r.user),
    facility: r.facility && r.facility.name !== undefined ? { name: r.facility.name } : null,
  }));
  const recentReviews = recentRev.map((r: any) => ({
    _id: r._id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
    user: person(r.user),
  }));

  res.json({
    success: true,
    data: {
      totals: {
        clubs: myClubIds.length,
        facilities: myFacilityIds.length,
        reservations: reservationCount,
        revenue: revenueAgg[0]?.total || 0,
        averageRating: Math.round((avgRatingAgg[0]?.avg || 0) * 10) / 10,
      },
      facilities,
      popularFacilities,
      series: { revenueByMonth, bookingsByDay },
      recentReservations,
      recentReviews,
    },
  });
}
