import request from 'supertest';
import app from '../src/app';
import { registerUser, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Slot } from '../src/models/Slot';

const TUNIS: [number, number] = [10.1815, 36.8065];

async function setupFacilityWithSlot() {
  const owner = await registerUser();
  await makeOrganizer(owner.user.id || owner.user._id);
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: owner.user.email, password: 'DemoPassword123!' });

  const facility = await Facility.create({
    name: 'City Football Arena',
    type: 'Football Field',
    sport: 'Football',
    location: { type: 'Point', coordinates: TUNIS },
    pricePerHour: 40,
    owner: owner.user._id,
    status: 'APPROVED',
  });

  const slot = await Slot.create({
    facility: facility._id,
    date: '2030-01-01',
    startTime: '18:00',
    endTime: '19:00',
    status: 'AVAILABLE',
  });

  return { facility, slot, ownerToken: login.body.data.accessToken };
}

describe('Reservations', () => {
  it('creates a reservation and marks the slot as booked', async () => {
    const { facility, slot } = await setupFacilityWithSlot();
    const { token } = await registerUser();

    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('CONFIRMED');

    const updatedSlot = await Slot.findById(slot._id);
    expect(updatedSlot?.status).toBe('BOOKED');
  });

  it('rejects booking an already booked slot', async () => {
    const { facility, slot } = await setupFacilityWithSlot();
    const first = await registerUser();
    await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${first.token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    const second = await registerUser();
    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${second.token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    expect(res.status).toBe(409);
  });

  it('cancels a reservation and frees the slot', async () => {
    const { facility, slot } = await setupFacilityWithSlot();
    const { token } = await registerUser();

    const created = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    const res = await request(app)
      .patch(`/api/reservations/${created.body.data._id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('CANCELLED');

    const freedSlot = await Slot.findById(slot._id);
    expect(freedSlot?.status).toBe('AVAILABLE');
  });
});
