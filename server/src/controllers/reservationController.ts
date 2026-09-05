import { Response } from 'express';
import { Reservation } from '../models/Reservation';
import { Slot } from '../models/Slot';
import { Facility } from '../models/Facility';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';

export async function listReservations(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = { user: req.user!.userId };
  if (req.query.status) filter.status = req.query.status;

  const [reservations, total] = await Promise.all([
    Reservation.find(filter)
      .populate('facility', 'name photos address')
      .sort({ date: -1, startTime: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Reservation.countDocuments(filter),
  ]);

  res.json({ success: true, data: reservations, meta: buildPaginationMeta(total, pagination) });
}

export async function getReservation(req: AuthRequest, res: Response) {
  const reservation = await Reservation.findById(req.params.id).populate('facility', 'name photos address');
  if (!reservation) throw ApiError.notFound('Reservation not found');
  if (reservation.user.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot view this reservation');
  }
  res.json({ success: true, data: reservation });
}

export async function createReservation(req: AuthRequest, res: Response) {
  const { facilityId, slotId } = req.body;

  const [facility, slot] = await Promise.all([Facility.findById(facilityId), Slot.findById(slotId)]);
  if (!facility) throw ApiError.notFound('Facility not found');
  if (!slot || slot.facility.toString() !== facilityId) throw ApiError.notFound('Slot not found');
  if (slot.status !== 'AVAILABLE') throw ApiError.conflict('This time slot is no longer available');

  slot.status = 'BOOKED';
  await slot.save();

  const reservation = await Reservation.create({
    user: req.user!.userId,
    facility: facility._id,
    slot: slot._id,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    price: facility.pricePerHour,
    status: 'CONFIRMED',
    paymentStatus: 'DEMO_PAID',
  });

  await Notification.create({
    user: req.user!.userId,
    type: 'RESERVATION_CONFIRMED',
    title: 'Booking confirmed',
    body: `Your reservation at ${facility.name} on ${slot.date} at ${slot.startTime} is confirmed.`,
  });

  res.status(201).json({ success: true, data: reservation });
}

export async function cancelReservation(req: AuthRequest, res: Response) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) throw ApiError.notFound('Reservation not found');
  if (reservation.user.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot cancel this reservation');
  }
  if (reservation.status === 'CANCELLED') throw ApiError.conflict('Reservation already cancelled');

  reservation.status = 'CANCELLED';
  await reservation.save();
  await Slot.findByIdAndUpdate(reservation.slot, { status: 'AVAILABLE' });

  await Notification.create({
    user: reservation.user,
    type: 'RESERVATION_CANCELLED',
    title: 'Booking cancelled',
    body: 'Your reservation has been cancelled.',
  });

  res.json({ success: true, data: reservation });
}
