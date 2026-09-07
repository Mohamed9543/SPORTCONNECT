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

  const facility = await Facility.findById(facilityId);
  if (!facility) throw ApiError.notFound('Facility not found');

  // Atomically flip the slot only if it is still AVAILABLE. This closes the
  // read-then-write race where two concurrent requests could both pass a
  // separate "is it available" check before either one persisted its booking.
  const slot = await Slot.findOneAndUpdate(
    { _id: slotId, facility: facilityId, status: 'AVAILABLE' },
    { status: 'BOOKED' },
    { new: true },
  );
  if (!slot) {
    const exists = await Slot.exists({ _id: slotId, facility: facilityId });
    throw exists ? ApiError.conflict('This time slot is no longer available') : ApiError.notFound('Slot not found');
  }

  let reservation;
  try {
    reservation = await Reservation.create({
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
  } catch (err) {
    // Roll back the slot hold if reservation creation failed for any reason,
    // so a transient error doesn't strand the slot as permanently BOOKED.
    await Slot.findByIdAndUpdate(slot._id, { status: 'AVAILABLE' });
    throw err;
  }

  await Notification.create({
    user: req.user!.userId,
    type: 'RESERVATION_CONFIRMED',
    title: 'Booking confirmed',
    body: `Your reservation at ${facility.name} on ${slot.date} at ${slot.startTime} is confirmed.`,
  });

  res.status(201).json({ success: true, data: reservation });
}

export async function cancelReservation(req: AuthRequest, res: Response) {
  const existing = await Reservation.findById(req.params.id);
  if (!existing) throw ApiError.notFound('Reservation not found');
  if (existing.user.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot cancel this reservation');
  }

  const reservation = await Reservation.findOneAndUpdate(
    { _id: existing._id, status: { $ne: 'CANCELLED' } },
    { status: 'CANCELLED' },
    { new: true },
  );
  if (!reservation) throw ApiError.conflict('Reservation already cancelled');

  await Slot.findByIdAndUpdate(reservation.slot, { status: 'AVAILABLE' });

  await Notification.create({
    user: reservation.user,
    type: 'RESERVATION_CANCELLED',
    title: 'Booking cancelled',
    body: 'Your reservation has been cancelled.',
  });

  res.json({ success: true, data: reservation });
}
