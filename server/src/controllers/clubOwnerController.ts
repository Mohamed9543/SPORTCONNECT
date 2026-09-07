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

  const [reservationCount, revenueAgg, avgRatingAgg, facilities, popularFacilities] = await Promise.all([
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
  ]);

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
    },
  });
}
