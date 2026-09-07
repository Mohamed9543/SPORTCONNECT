import { Activity } from '../models/Activity';
import { Reservation } from '../models/Reservation';
import { Review } from '../models/Review';
import { User } from '../models/User';
import { UserBadge } from '../models/UserBadge';
import { Notification } from '../models/Notification';

export interface BadgeDef {
  key: string;
  title: string;
  description: string;
  icon: string;
  check: (userId: string) => Promise<boolean>;
}

export const BADGES: BadgeDef[] = [
  {
    key: 'first_match',
    title: 'First Match',
    description: 'Joined your first activity',
    icon: '🥇',
    check: async (userId) => (await Activity.countDocuments({ participants: userId })) >= 1,
  },
  {
    key: 'sport_explorer',
    title: 'Sport Explorer',
    description: 'Joined activities in 3 different sports',
    icon: '🧭',
    check: async (userId) => {
      const sports = await Activity.distinct('sport', { participants: userId });
      return sports.length >= 3;
    },
  },
  {
    key: 'team_player',
    title: 'Team Player',
    description: 'Joined 5 activities',
    icon: '🤝',
    check: async (userId) => (await Activity.countDocuments({ participants: userId })) >= 5,
  },
  {
    key: 'ten_activities',
    title: '10 Activities',
    description: 'Joined 10 activities',
    icon: '🔟',
    check: async (userId) => (await Activity.countDocuments({ participants: userId })) >= 10,
  },
  {
    key: 'fifty_activities',
    title: '50 Activities',
    description: 'Joined 50 activities',
    icon: '🏆',
    check: async (userId) => (await Activity.countDocuments({ participants: userId })) >= 50,
  },
  {
    key: 'regular_player',
    title: 'Regular Player',
    description: 'Booked 5 facility reservations',
    icon: '📅',
    check: async (userId) => (await Reservation.countDocuments({ user: userId, status: { $ne: 'CANCELLED' } })) >= 5,
  },
  {
    key: 'reviewer',
    title: 'Trusted Reviewer',
    description: 'Left 3 reviews',
    icon: '⭐',
    check: async (userId) => (await Review.countDocuments({ user: userId })) >= 3,
  },
];

const POINTS_PER_BADGE = 50;

/**
 * Re-evaluates every badge for a user and awards any newly-earned ones. Cheap
 * enough to call after the handful of actions that can unlock a badge (join,
 * reservation, review) since each check is a small indexed count query.
 */
export async function evaluateBadgesForUser(userId: string): Promise<BadgeDef[]> {
  const existing = new Set((await UserBadge.find({ user: userId })).map((b) => b.badgeKey));
  const newlyAwarded: BadgeDef[] = [];

  for (const badge of BADGES) {
    if (existing.has(badge.key)) continue;
    if (await badge.check(userId)) {
      await UserBadge.create({ user: userId, badgeKey: badge.key });
      newlyAwarded.push(badge);
    }
  }

  if (newlyAwarded.length > 0) {
    await User.findByIdAndUpdate(userId, { $inc: { points: newlyAwarded.length * POINTS_PER_BADGE } });
    await Notification.insertMany(
      newlyAwarded.map((b) => ({
        user: userId,
        type: 'BADGE_AWARDED',
        title: `New badge: ${b.title}`,
        body: b.description,
      })),
    );
  }

  return newlyAwarded;
}

export async function awardPoints(userId: string, points: number): Promise<void> {
  await User.findByIdAndUpdate(userId, { $inc: { points } });
}
