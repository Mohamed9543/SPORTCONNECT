import { Response } from 'express';
import { Reservation } from '../models/Reservation';
import { Activity } from '../models/Activity';
import { Event as EventModel } from '../models/Event';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { buildIcsEvent } from '../utils/ics';

interface CalendarItem {
  id: string;
  type: 'reservation' | 'activity' | 'event';
  title: string;
  date: string;
  startTime: string;
  endTime: string;
}

export async function getMyCalendar(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;

  const [reservations, activities, events] = await Promise.all([
    Reservation.find({ user: userId, status: { $ne: 'CANCELLED' } }).populate('facility', 'name'),
    Activity.find({ participants: userId }),
    EventModel.find({ participants: userId }),
  ]);

  const items: CalendarItem[] = [
    ...reservations.map((r) => ({
      id: r._id.toString(),
      type: 'reservation' as const,
      title: `Booking at ${(r.facility as any)?.name || 'Facility'}`,
      date: r.date,
      startTime: r.startTime,
      endTime: r.endTime,
    })),
    ...activities.map((a) => ({
      id: a._id.toString(),
      type: 'activity' as const,
      title: a.title,
      date: a.date,
      startTime: a.startTime,
      endTime: a.endTime,
    })),
    ...events.map((e) => ({
      id: e._id.toString(),
      type: 'event' as const,
      title: e.title,
      date: e.date,
      startTime: e.startTime,
      endTime: e.startTime,
    })),
  ].sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));

  res.json({ success: true, data: items });
}

export async function downloadIcs(req: AuthRequest, res: Response) {
  const { type, id } = req.params;
  let ics: string;

  if (type === 'reservation') {
    const r = await Reservation.findById(id).populate('facility', 'name address');
    if (!r) throw ApiError.notFound('Reservation not found');
    const facility = r.facility as any;
    ics = buildIcsEvent({
      uid: r._id.toString(),
      title: `SportConnect booking at ${facility?.name || ''}`,
      location: facility?.address,
      date: r.date,
      startTime: r.startTime,
      endTime: r.endTime,
    });
  } else if (type === 'activity') {
    const a = await Activity.findById(id);
    if (!a) throw ApiError.notFound('Activity not found');
    ics = buildIcsEvent({
      uid: a._id.toString(),
      title: a.title,
      description: a.description,
      location: a.address,
      date: a.date,
      startTime: a.startTime,
      endTime: a.endTime,
    });
  } else if (type === 'event') {
    const e = await EventModel.findById(id);
    if (!e) throw ApiError.notFound('Event not found');
    ics = buildIcsEvent({
      uid: e._id.toString(),
      title: e.title,
      description: e.description,
      location: e.address,
      date: e.date,
      startTime: e.startTime,
      endTime: e.startTime,
    });
  } else {
    throw ApiError.badRequest('Unknown calendar item type');
  }

  res.setHeader('Content-Type', 'text/calendar');
  res.setHeader('Content-Disposition', `attachment; filename="sportconnect-${type}-${id}.ics"`);
  res.send(ics);
}
