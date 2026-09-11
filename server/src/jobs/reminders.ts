import cron from 'node-cron';
import { Reservation } from '../models/Reservation';
import { Activity } from '../models/Activity';
import { Notification } from '../models/Notification';
import { logger } from '../utils/logger';

function toDate(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`);
}

/**
 * Runs every 15 minutes, finds reservations/activities starting in roughly
 * 24h or 2h, and fires a reminder notification exactly once per window
 * (tracked via reminder24hSentAt/reminder2hSentAt) so a slow tick or a
 * restart never double-sends.
 */
async function checkReservationReminders() {
  const now = new Date();
  const upcoming = await Reservation.find({
    status: 'CONFIRMED',
    date: { $gte: now.toISOString().slice(0, 10) },
  }).populate('facility', 'name');

  for (const reservation of upcoming) {
    const startsAt = toDate(reservation.date, reservation.startTime);
    const hoursUntil = (startsAt.getTime() - now.getTime()) / (1000 * 60 * 60);
    const facilityName = (reservation.facility as any)?.name || 'your facility';

    if (!reservation.reminder24hSentAt && hoursUntil <= 24 && hoursUntil > 23.5) {
      await Notification.create({
        user: reservation.user,
        type: 'ACTIVITY_REMINDER',
        title: 'Booking tomorrow',
        body: `Your reservation at ${facilityName} is tomorrow at ${reservation.startTime}.`,
      });
      reservation.reminder24hSentAt = now;
      await reservation.save();
    } else if (!reservation.reminder2hSentAt && hoursUntil <= 2 && hoursUntil > 1.5) {
      await Notification.create({
        user: reservation.user,
        type: 'ACTIVITY_REMINDER',
        title: 'Booking starting soon',
        body: `Your reservation at ${facilityName} starts in 2 hours.`,
      });
      reservation.reminder2hSentAt = now;
      await reservation.save();
    }
  }
}

async function checkActivityReminders() {
  const now = new Date();
  const upcoming = await Activity.find({
    status: { $in: ['OPEN', 'FULL'] },
    date: { $gte: now.toISOString().slice(0, 10) },
  });

  for (const activity of upcoming) {
    const startsAt = toDate(activity.date, activity.startTime);
    const hoursUntil = (startsAt.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (!activity.reminder24hSentAt && hoursUntil <= 24 && hoursUntil > 23.5) {
      await Notification.insertMany(
        activity.participants.map((p) => ({
          user: p,
          type: 'ACTIVITY_REMINDER',
          title: 'Activity tomorrow',
          body: `${activity.title} is tomorrow at ${activity.startTime}.`,
        })),
      );
      activity.reminder24hSentAt = now;
      await activity.save();
    } else if (!activity.reminder2hSentAt && hoursUntil <= 2 && hoursUntil > 1.5) {
      await Notification.insertMany(
        activity.participants.map((p) => ({
          user: p,
          type: 'ACTIVITY_REMINDER',
          title: 'Activity starting soon',
          body: `${activity.title} starts in 2 hours.`,
        })),
      );
      activity.reminder2hSentAt = now;
      await activity.save();
    }
  }
}

export function startReminderJob(): void {
  cron.schedule('*/15 * * * *', () => {
    Promise.all([checkReservationReminders(), checkActivityReminders()]).catch((err) =>
      logger.error('Reminder job failed', err),
    );
  });
  logger.info('Reminder job scheduled (every 15 minutes)');
}

// Exported for tests, which call these directly rather than waiting on cron.
export const __testables = { checkReservationReminders, checkActivityReminders };
