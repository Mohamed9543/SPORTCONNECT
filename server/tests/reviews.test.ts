import request from 'supertest';
import app from '../src/app';
import { registerUser, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Slot } from '../src/models/Slot';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Reviews', () => {
  it('creates a review for a facility and updates its rating', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'City Football Arena',
      type: 'Football Field',
      sport: 'Football',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const { token } = await registerUser();
    const res = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetType: 'Facility', targetId: facility._id.toString(), rating: 5, comment: 'Great pitch' });

    expect(res.status).toBe(201);

    const updated = await Facility.findById(facility._id);
    expect(updated?.rating).toBe(5);
    expect(updated?.reviewCount).toBe(1);
  });

  it('prevents a duplicate review for the same reservation', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'City Football Arena',
      type: 'Football Field',
      sport: 'Football',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });
    const slot = await Slot.create({
      facility: facility._id,
      date: '2030-01-01',
      startTime: '18:00',
      endTime: '19:00',
    });

    const { token } = await registerUser();
    const reservation = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    const reservationId = reservation.body.data._id;

    const first = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetType: 'Facility', targetId: facility._id.toString(), reservation: reservationId, rating: 4 });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetType: 'Facility', targetId: facility._id.toString(), reservation: reservationId, rating: 2 });
    expect(second.status).toBe(409);
  });
});
