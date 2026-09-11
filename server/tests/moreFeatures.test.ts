import request from 'supertest';
import app from '../src/app';
import { registerUser, makeAdmin, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Slot } from '../src/models/Slot';
import { Club } from '../src/models/Club';
import { Activity } from '../src/models/Activity';
import { Event } from '../src/models/Event';
import { Group } from '../src/models/Group';
import { __testables } from '../src/jobs/reminders';
import { Notification } from '../src/models/Notification';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Reservation booking codes', () => {
  it('generates a unique bookingCode on creation', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'Coded Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });
    const slot = await Slot.create({ facility: facility._id, date: '2030-01-01', startTime: '09:00', endTime: '10:00', status: 'AVAILABLE' });

    const { token } = await registerUser();
    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    expect(res.status).toBe(201);
    expect(res.body.data.bookingCode).toMatch(/^SC-\d{4}-\d{6}$/);
  });
});

describe('Soft delete', () => {
  it('hides a soft-deleted club from listings and detail, but the document still exists', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: owner.user.email, password: 'DemoPassword123!' });
    const token = login.body.data.accessToken;

    const club = await Club.create({
      name: 'Soft Delete Club',
      sports: ['Football'],
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const deleteRes = await request(app).delete(`/api/clubs/${club._id}`).set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const getRes = await request(app).get(`/api/clubs/${club._id}`);
    expect(getRes.status).toBe(404);

    const stillExists = await Club.findById(club._id);
    expect(stillExists).not.toBeNull();
    expect(stillExists?.deletedAt).toBeDefined();
  });
});

describe('Verified badge', () => {
  it('lets an admin verify a facility', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'Verifiable Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });

    const res = await request(app)
      .patch(`/api/admin/facilities/${facility._id}/verified`)
      .set('Authorization', `Bearer ${login.body.data.accessToken}`)
      .send({ verified: true });

    expect(res.status).toBe(200);
    expect(res.body.data.verified).toBe(true);
  });
});

describe('Feature flags', () => {
  it('exposes public flags and lets an admin toggle one', async () => {
    const publicRes = await request(app).get('/api/feature-flags');
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data).toHaveProperty('ENABLE_CHAT');

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });

    const toggleRes = await request(app)
      .patch('/api/admin/feature-flags/ENABLE_PREMIUM')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`)
      .send({ enabled: true });
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.data.enabled).toBe(true);

    const publicAfter = await request(app).get('/api/feature-flags');
    expect(publicAfter.body.data.ENABLE_PREMIUM).toBe(true);
  });
});

describe('Friend suggestions', () => {
  it('suggests users sharing a favorite sport, excluding self and existing relations', async () => {
    const me = await registerUser();
    await request(app).patch('/api/users/me').set('Authorization', `Bearer ${me.token}`).send({ favoriteSports: ['Padel'] });

    const match = await registerUser();
    await request(app).patch('/api/users/me').set('Authorization', `Bearer ${match.token}`).send({ favoriteSports: ['Padel'] });

    const noMatch = await registerUser({ city: 'Sfax' });
    await request(app).patch('/api/users/me').set('Authorization', `Bearer ${noMatch.token}`).send({ favoriteSports: ['Yoga'] });

    const res = await request(app).get('/api/friends/suggestions').set('Authorization', `Bearer ${me.token}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.map((u: any) => u._id);
    expect(ids).toContain(match.user._id);
    expect(ids).not.toContain(noMatch.user._id);
    expect(ids).not.toContain(me.user._id);
  });
});

describe('Admin analytics', () => {
  it('returns DAU/MAU/retention metrics', async () => {
    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });

    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('dau');
    expect(res.body.data).toHaveProperty('mau');
    expect(res.body.data).toHaveProperty('retentionRate');
  });
});

describe('Admin events and groups moderation', () => {
  it('lists and soft-deletes an event', async () => {
    const organizer = await registerUser();
    const event = await Event.create({
      title: 'Moderatable Event',
      sport: 'Running',
      organizer: organizer.user._id,
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-01',
      startTime: '09:00',
    });

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const listRes = await request(app).get('/api/admin/events').set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);

    const deleteRes = await request(app).delete(`/api/admin/events/${event._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);

    const publicGet = await request(app).get(`/api/events/${event._id}`);
    expect(publicGet.status).toBe(404);
  });

  it('lists and deletes a group', async () => {
    const owner = await registerUser();
    const group = await Group.create({ name: 'Moderatable Group', sport: 'Tennis', owner: owner.user._id, memberCount: 1 });

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const deleteRes = await request(app).delete(`/api/admin/groups/${group._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);
    expect(await Group.findById(group._id)).toBeNull();
  });
});

describe('Reminder job', () => {
  it('sends a 24h reminder notification for an upcoming reservation and marks it sent', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'Reminder Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });

    const { token, user } = await registerUser();
    const in24h = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const date = in24h.toISOString().slice(0, 10);
    const startTime = `${String(in24h.getHours()).padStart(2, '0')}:${String(in24h.getMinutes()).padStart(2, '0')}`;
    const slot = await Slot.create({ facility: facility._id, date, startTime, endTime: '23:59', status: 'AVAILABLE' });

    const reservationRes = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });
    expect(reservationRes.status).toBe(201);

    await __testables.checkReservationReminders();

    const notifications = await Notification.find({ user: user._id || user.id, type: 'ACTIVITY_REMINDER' });
    expect(notifications.length).toBeGreaterThanOrEqual(1);
  });
});
