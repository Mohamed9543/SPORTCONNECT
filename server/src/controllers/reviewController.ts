import { Response } from 'express';
import { Types } from 'mongoose';
import { Review } from '../models/Review';
import { Club } from '../models/Club';
import { Facility } from '../models/Facility';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

async function recalculateRating(targetType: string, targetId: string) {
  const stats = await Review.aggregate([
    { $match: { targetType, targetId: new Types.ObjectId(targetId) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0]?.avg || 0;
  const count = stats[0]?.count || 0;

  const update = { rating: Math.round(avg * 10) / 10, reviewCount: count };
  if (targetType === 'Club') await Club.findByIdAndUpdate(targetId, update);
  if (targetType === 'Facility') await Facility.findByIdAndUpdate(targetId, update);
}

export async function listReviewsForTarget(req: AuthRequest, res: Response) {
  const reviews = await Review.find({ targetId: req.params.targetId })
    .populate('user', 'firstName lastName avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
}

export async function createReview(req: AuthRequest, res: Response) {
  const { targetType, targetId, reservation, rating, comment } = req.body;

  if (reservation) {
    const existing = await Review.findOne({ user: req.user!.userId, reservation });
    if (existing) throw ApiError.conflict('You already reviewed this reservation');
  }

  const review = await Review.create({
    user: req.user!.userId,
    targetType,
    targetId,
    reservation,
    rating,
    comment,
  });

  await recalculateRating(targetType, targetId);

  res.status(201).json({ success: true, data: review });
}
