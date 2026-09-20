import { Response } from 'express';
import { UserBadge } from '../models/UserBadge';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { BADGES } from '../services/gamificationService';

export async function listMyBadges(req: AuthRequest, res: Response) {
  const earned = await UserBadge.find({ user: req.user!.userId });
  const earnedKeys = new Set(earned.map((b) => b.badgeKey));

  const data = BADGES.map((b) => ({
    key: b.key,
    title: b.title,
    description: b.description,
    icon: b.icon,
    earned: earnedKeys.has(b.key),
    awardedAt: earned.find((e) => e.badgeKey === b.key)?.awardedAt,
  }));

  res.json({ success: true, data });
}

// Points are global, so the filters narrow the ranked population: `city`
// matches the profile city (case-insensitive exact), `sport` matches users who
// list it in favoriteSports.
export async function getLeaderboard(req: AuthRequest, res: Response) {
  const filter: Record<string, unknown> = { isSuspended: false };
  if (typeof req.query.city === 'string' && req.query.city.trim()) {
    const city = req.query.city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.city = { $regex: `^${city}$`, $options: 'i' };
  }
  if (typeof req.query.sport === 'string' && req.query.sport.trim()) {
    filter.favoriteSports = req.query.sport.trim();
  }

  const topUsers = await User.find(filter)
    .select('firstName lastName avatar points')
    .sort({ points: -1 })
    .limit(20);

  res.json({ success: true, data: topUsers });
}
