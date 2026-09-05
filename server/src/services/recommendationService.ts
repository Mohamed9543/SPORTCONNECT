import { Activity, IActivity } from '../models/Activity';
import { User } from '../models/User';
import { distanceKm } from '../utils/geo';

const SKILL_ORDER = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];

export interface RecommendedActivity {
  activity: IActivity;
  score: number;
}

/**
 * Weighted match score (0-100): favoriteSports 40, skillLevel closeness 20,
 * distance 25, rating/fill-rate proxy 15. Kept simple on purpose so it can be
 * swapped for a real ML ranker later without touching callers.
 */
export async function getRecommendedActivities(
  userId: string,
  origin?: [number, number],
  limit = 10,
): Promise<RecommendedActivity[]> {
  const user = await User.findById(userId);
  if (!user) return [];

  const candidates = await Activity.find({ status: 'OPEN', date: { $gte: new Date().toISOString().slice(0, 10) } })
    .limit(200)
    .populate('organizer', 'firstName lastName avatar');

  const scored = candidates.map((activity) => {
    let score = 0;

    if (user.favoriteSports.includes(activity.sport)) score += 40;

    const userSkillIdx = SKILL_ORDER.indexOf(user.skillLevel);
    const activitySkillIdx = SKILL_ORDER.indexOf(activity.skillLevel);
    const skillDiff = Math.abs(userSkillIdx - activitySkillIdx);
    score += Math.max(0, 20 - skillDiff * 10);

    if (origin) {
      const km = distanceKm(origin, activity.location.coordinates);
      score += Math.max(0, 25 - km);
    } else {
      score += 12;
    }

    const fillRate = activity.participants.length / activity.maxParticipants;
    score += fillRate > 0.3 && fillRate < 1 ? 15 : 8;

    return { activity, score: Math.round(Math.min(100, score)) };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
