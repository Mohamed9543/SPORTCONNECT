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

export async function getLeaderboard(_req: AuthRequest, res: Response) {
  const topUsers = await User.find({ isSuspended: false })
    .select('firstName lastName avatar points')
    .sort({ points: -1 })
    .limit(20);

  res.json({ success: true, data: topUsers });
}
