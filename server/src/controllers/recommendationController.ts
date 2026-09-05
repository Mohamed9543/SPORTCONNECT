import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getRecommendedActivities } from '../services/recommendationService';

export async function getRecommendations(req: AuthRequest, res: Response) {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const origin: [number, number] | undefined = !Number.isNaN(lat) && !Number.isNaN(lng) ? [lng, lat] : undefined;

  const recommendations = await getRecommendedActivities(req.user!.userId, origin);
  res.json({
    success: true,
    data: recommendations.map((r) => ({ activity: r.activity, matchPercent: r.score })),
  });
}
