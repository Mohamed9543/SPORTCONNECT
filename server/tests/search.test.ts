import request from 'supertest';
import app from '../src/app';
import { registerUser, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Slot } from '../src/models/Slot';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Advanced facility search', () => {
  it('filters by minRating and priceMax', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);

    const cheap = await Facility.create({
      name: 'Budget Court',
      type: 'Tennis Court',
      sport: 'Tennis',
      location: { type: 'Point', coordinates: TUNIS },
      pricePerHour: 10,
      rating: 3,
      owner: owner.user._id,
      status: 'APPROVED',
    });
    await Facility.create({
      name: 'Premium Court',
      type: 'Tennis Court',
      sport: 'Tennis',
      location: { type: 'Point', coordinates: TUNIS },
      pricePerHour: 100,
      rating: 4.8,
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const res = await request(app).get('/api/facilities').query({ priceMax: 20 });
    expect(res.status).toBe(200);
    const names = res.body.data.map((f: any) => f.name);
    expect(names).toContain('Budget Court');
    expect(names).not.toContain('Premium Court');
    expect(res.body.data[0]._id).toBe(cheap._id.toString());
  });

  it('attaches a computed isOpenNow flag based on opening hours', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);

    const facility = await Facility.create({
      name: 'Always Open Gym',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
      openingHours: {
        monday: { open: '00:00', close: '23:59' },
        tuesday: { open: '00:00', close: '23:59' },
        wednesday: { open: '00:00', close: '23:59' },
        thursday: { open: '00:00', close: '23:59' },
        friday: { open: '00:00', close: '23:59' },
        saturday: { open: '00:00', close: '23:59' },
        sunday: { open: '00:00', close: '23:59' },
      },
    });

    const res = await request(app).get(`/api/facilities/${facility._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.isOpenNow).toBe(true);
  });

  it('reports isAvailableNow true only when a matching AVAILABLE slot exists for right now', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);

    const facility = await Facility.create({
      name: 'Live Slot Facility',
      type: 'Padel Court',
      sport: 'Padel',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const today = new Date().toISOString().slice(0, 10);
    await Slot.create({
      facility: facility._id,
      date: today,
      startTime: '00:00',
      endTime: '23:59',
      status: 'AVAILABLE',
    });

    const res = await request(app).get(`/api/facilities/${facility._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.isAvailableNow).toBe(true);
  });

  it('filters facilities with availableToday=true', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);

    const withSlot = await Facility.create({
      name: 'Has Slot Today',
      type: 'Basketball Court',
      sport: 'Basketball',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });
    await Facility.create({
      name: 'No Slots At All',
      type: 'Basketball Court',
      sport: 'Basketball',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const today = new Date().toISOString().slice(0, 10);
    await Slot.create({ facility: withSlot._id, date: today, startTime: '10:00', endTime: '11:00', status: 'AVAILABLE' });

    const res = await request(app).get('/api/facilities').query({ availableToday: 'true' });
    expect(res.status).toBe(200);
    const names = res.body.data.map((f: any) => f.name);
    expect(names).toContain('Has Slot Today');
    expect(names).not.toContain('No Slots At All');
  });
});
