import request from 'supertest';
import app from '../src/app';
import { registerUser, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Slot } from '../src/models/Slot';
import { Reservation } from '../src/models/Reservation';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Reservation concurrency', () => {
  it('only lets one of two concurrent booking requests succeed for the same slot', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);

    const facility = await Facility.create({
      name: 'Contested Court',
      type: 'Padel Court',
      sport: 'Padel',
      location: { type: 'Point', coordinates: TUNIS },
      pricePerHour: 30,
      owner: owner.user._id,
      status: 'APPROVED',
    });
    const slot = await Slot.create({
      facility: facility._id,
      date: '2030-06-01',
      startTime: '18:00',
      endTime: '19:00',
      status: 'AVAILABLE',
    });

    const userA = await registerUser();
    const userB = await registerUser();

    const [resA, resB] = await Promise.all([
      request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() }),
      request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 409]);

    const reservations = await Reservation.find({ slot: slot._id });
    expect(reservations).toHaveLength(1);

    const finalSlot = await Slot.findById(slot._id);
    expect(finalSlot?.status).toBe('BOOKED');
  });
});
