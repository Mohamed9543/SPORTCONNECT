import { Response } from 'express';
import crypto from 'crypto';
import { Reservation } from '../models/Reservation';
import { Slot } from '../models/Slot';
import { Facility } from '../models/Facility';
import { Notification } from '../models/Notification';
import { Payment } from '../models/Payment';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { evaluateBadgesForUser, awardPoints } from '../services/gamificationService';

function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 1_000_000)
    .toString()
    .padStart(6, '0');
  return `SC-${year}-${random}`;
}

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
    // bookingCode collisions are astronomically unlikely (1-in-a-million per
    // year) but retried once for safety since it's backed by a unique index.
    for (let attempt = 0; attempt < 3 && !reservation; attempt += 1) {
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
          bookingCode: generateBookingCode(),
        });
      } catch (err: any) {
        if (err?.code !== 11000 || attempt === 2) throw err;
      }
    }
    if (!reservation) throw new Error('Failed to create reservation after retries');

    // Demo payment provider: settles instantly so the booking flow stays a
    // single step (per the MVP spec), but is modeled as a real Payment
    // record so a real provider can be dropped in later behind this same
    // shape (pending -> succeeded/failed, refundable, webhook-updatable).
    await Payment.create({
      user: req.user!.userId,
      reservation: reservation._id,
      amount: facility.pricePerHour,
      currency: 'TND',
      provider: 'demo',
      transactionId: `demo_${crypto.randomBytes(12).toString('hex')}`,
      status: 'SUCCEEDED',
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

  await awardPoints(req.user!.userId, 10);
  evaluateBadgesForUser(req.user!.userId).catch(() => undefined);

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
  await Payment.findOneAndUpdate(
    { reservation: reservation._id, status: 'SUCCEEDED' },
    { status: 'REFUNDED' },
  );

  await Notification.create({
    user: reservation.user,
    type: 'RESERVATION_CANCELLED',
    title: 'Booking cancelled',
    body: 'Your reservation has been cancelled.',
  });

  res.json({ success: true, data: reservation });
}
