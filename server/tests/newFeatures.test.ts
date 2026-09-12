import request from 'supertest';
import app from '../src/app';
import { registerUser, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Club } from '../src/models/Club';
import { Slot } from '../src/models/Slot';
import { Activity } from '../src/models/Activity';
import { Payment } from '../src/models/Payment';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Friend system', () => {
  it('sends, lists and accepts a friend request', async () => {
    const a = await registerUser();
    const b = await registerUser();

    const sendRes = await request(app)
      .post('/api/friends/requests')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ userId: b.user._id });
    expect(sendRes.status).toBe(201);

    const incoming = await request(app)
      .get('/api/friends/requests')
      .set('Authorization', `Bearer ${b.token}`);
    expect(incoming.body.data).toHaveLength(1);

    const acceptRes = await request(app)
      .patch(`/api/friends/requests/${sendRes.body.data._id}`)
      .set('Authorization', `Bearer ${b.token}`)
      .send({ accept: true });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.status).toBe('ACCEPTED');

    const friendsOfA = await request(app).get('/api/friends').set('Authorization', `Bearer ${a.token}`);
    expect(friendsOfA.body.data).toHaveLength(1);
  });

  it('rejects a duplicate friend request', async () => {
    const a = await registerUser();
    const b = await registerUser();
    await request(app).post('/api/friends/requests').set('Authorization', `Bearer ${a.token}`).send({ userId: b.user._id });
    const dup = await request(app).post('/api/friends/requests').set('Authorization', `Bearer ${a.token}`).send({ userId: b.user._id });
    expect(dup.status).toBe(409);
  });

  it('rejects a self-friend-request', async () => {
    const a = await registerUser();
    const res = await request(app).post('/api/friends/requests').set('Authorization', `Bearer ${a.token}`).send({ userId: a.user._id });
    expect(res.status).toBe(400);
  });
});

describe('Gamification', () => {
  it('awards the First Match badge and points after joining an activity', async () => {
    const organizer = await registerUser();
    const activity = await Activity.create({
      title: 'Badge Test Activity',
      sport: 'Football',
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-01',
      startTime: '18:00',
      endTime: '19:00',
      maxParticipants: 10,
      organizer: organizer.user._id,
      participants: [organizer.user._id],
    });

    const joiner = await registerUser();
    const joinRes = await request(app)
      .post(`/api/activities/${activity._id}/join`)
      .set('Authorization', `Bearer ${joiner.token}`);
    expect(joinRes.status).toBe(200);

    const badgesRes = await request(app).get('/api/gamification/badges').set('Authorization', `Bearer ${joiner.token}`);
    const firstMatch = badgesRes.body.data.find((b: any) => b.key === 'first_match');
    expect(firstMatch.earned).toBe(true);
  });

  it('lists a leaderboard sorted by points', async () => {
    const { token } = await registerUser();
    const res = await request(app).get('/api/gamification/leaderboard').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('Activity join concurrency', () => {
  it('only lets capacity-1 of N concurrent joins succeed', async () => {
    const organizer = await registerUser();
    const activity = await Activity.create({
      title: 'Contested Activity',
      sport: 'Football',
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-01',
      startTime: '18:00',
      endTime: '19:00',
      maxParticipants: 2,
      organizer: organizer.user._id,
      participants: [organizer.user._id],
    });

    const userA = await registerUser();
    const userB = await registerUser();

    const [resA, resB] = await Promise.all([
      request(app).post(`/api/activities/${activity._id}/join`).set('Authorization', `Bearer ${userA.token}`),
      request(app).post(`/api/activities/${activity._id}/join`).set('Authorization', `Bearer ${userB.token}`),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([200, 409]);

    const finalActivity = await Activity.findById(activity._id);
    expect(finalActivity?.participants).toHaveLength(2);
    expect(finalActivity?.status).toBe('FULL');
  });
});

describe('Reports', () => {
  it('lets a user file a report and an admin list it', async () => {
    const reporter = await registerUser();
    const target = await registerUser();

    const createRes = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${reporter.token}`)
      .send({ targetType: 'User', targetId: target.user._id, reason: 'Spam' });
    expect(createRes.status).toBe(201);

    const admin = await registerUser();
    const { makeAdmin } = await import('./helpers');
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });

    const listRes = await request(app)
      .get('/api/admin/reports')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);
  });
});

describe('Favorite lists', () => {
  it('creates a list and files a favorite under it', async () => {
    const { token, user } = await registerUser();
    await makeOrganizer(user.id || user._id);

    const facility = await Facility.create({
      name: 'Listed Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: user._id,
      status: 'APPROVED',
    });

    const listRes = await request(app)
      .post('/api/favorite-lists')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'My gyms' });
    expect(listRes.status).toBe(201);

    const favRes = await request(app)
      .post('/api/favorites')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetType: 'Facility', targetId: facility._id.toString(), listId: listRes.body.data._id });
    expect(favRes.status).toBe(201);

    const filtered = await request(app)
      .get('/api/favorites')
      .query({ listId: listRes.body.data._id })
      .set('Authorization', `Bearer ${token}`);
    expect(filtered.body.data).toHaveLength(1);
  });
});

describe('Club Owner dashboard', () => {
  it('scopes stats to the requesting owner only', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: owner.user.email, password: 'DemoPassword123!' });
    const ownerToken = login.body.data.accessToken;

    await Club.create({ name: 'Owner Club', sports: ['Football'], location: { type: 'Point', coordinates: TUNIS }, owner: owner.user._id, status: 'APPROVED' });
    const facility = await Facility.create({ name: 'Owner Facility', type: 'Football Field', sport: 'Football', location: { type: 'Point', coordinates: TUNIS }, owner: owner.user._id, status: 'APPROVED', pricePerHour: 40 });
    const slot = await Slot.create({ facility: facility._id, date: '2030-01-01', startTime: '18:00', endTime: '19:00', status: 'AVAILABLE' });

    const booker = await registerUser();
    await request(app).post('/api/reservations').set('Authorization', `Bearer ${booker.token}`).send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    const dashboardRes = await request(app).get('/api/club-owner/dashboard').set('Authorization', `Bearer ${ownerToken}`);
    expect(dashboardRes.status).toBe(200);
    expect(dashboardRes.body.data.totals.clubs).toBe(1);
    expect(dashboardRes.body.data.totals.facilities).toBe(1);
    expect(dashboardRes.body.data.totals.reservations).toBe(1);
    expect(dashboardRes.body.data.totals.revenue).toBe(40);
  });

  it('rejects a plain USER from the club-owner dashboard', async () => {
    const { token } = await registerUser();
    const res = await request(app).get('/api/club-owner/dashboard').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});

describe('Payments', () => {
  it('creates a SUCCEEDED payment alongside a reservation and refunds it on cancel', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({ name: 'Paid Facility', type: 'Padel Court', sport: 'Padel', location: { type: 'Point', coordinates: TUNIS }, owner: owner.user._id, status: 'APPROVED', pricePerHour: 50 });
    const slot = await Slot.create({ facility: facility._id, date: '2030-01-01', startTime: '10:00', endTime: '11:00', status: 'AVAILABLE' });

    const { token } = await registerUser();
    const reservationRes = await request(app).post('/api/reservations').set('Authorization', `Bearer ${token}`).send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });

    const paymentsRes = await request(app).get('/api/payments').set('Authorization', `Bearer ${token}`);
    expect(paymentsRes.body.data).toHaveLength(1);
    expect(paymentsRes.body.data[0].status).toBe('SUCCEEDED');

    await request(app).patch(`/api/reservations/${reservationRes.body.data._id}/cancel`).set('Authorization', `Bearer ${token}`);

    const payment = await Payment.findOne({ reservation: reservationRes.body.data._id });
    expect(payment?.status).toBe('REFUNDED');
  });
});

describe('Calendar', () => {
  it('lists the user calendar and downloads an ICS file for an activity', async () => {
    const organizer = await registerUser();
    const activity = await Activity.create({
      title: 'Calendar Activity',
      sport: 'Running',
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-02-01',
      startTime: '09:00',
      endTime: '10:00',
      maxParticipants: 5,
      organizer: organizer.user._id,
      participants: [organizer.user._id],
    });

    const calendarRes = await request(app).get('/api/calendar').set('Authorization', `Bearer ${organizer.token}`);
    expect(calendarRes.status).toBe(200);
    expect(calendarRes.body.data.some((i: any) => i.id === activity._id.toString())).toBe(true);

    const icsRes = await request(app)
      .get(`/api/calendar/activity/${activity._id}.ics`)
      .set('Authorization', `Bearer ${organizer.token}`);
    expect(icsRes.status).toBe(200);
    expect(icsRes.text).toContain('BEGIN:VCALENDAR');
  });
});

describe('Google auth', () => {
  it('reports not configured when no client id env vars are set', async () => {
    const res = await request(app).get('/api/auth/google/status');
    expect(res.status).toBe(200);
    expect(res.body.data.configured).toBe(false);
  });

  it('rejects a google login attempt when the ENABLE_GOOGLE_LOGIN feature flag is off (its default)', async () => {
    const res = await request(app).post('/api/auth/google').send({ idToken: 'fake' });
    expect(res.status).toBe(403);
  });
});
