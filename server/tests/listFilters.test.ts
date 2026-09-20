import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { registerUser, makeAdmin, makeOrganizer } from './helpers';
import { Facility } from '../src/models/Facility';
import { Club } from '../src/models/Club';
import { Activity } from '../src/models/Activity';
import { Reservation } from '../src/models/Reservation';
import { Review } from '../src/models/Review';
import { Slot } from '../src/models/Slot';
import { AuditLog } from '../src/models/AuditLog';
import { User } from '../src/models/User';
import { Message } from '../src/models/Message';
import { Conversation } from '../src/models/Conversation';

const TUNIS: [number, number] = [10.1815, 36.8065];
const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

describe('List filters: verified / minRating / maxPrice / sort', () => {
  it('filters and sorts facilities', async () => {
    const owner = await registerUser();
    const mk = (name: string, o: Record<string, unknown>) =>
      Facility.create({ name, type: 'Gym', sport: 'Gym', location: { type: 'Point', coordinates: TUNIS }, owner: owner.user._id, status: 'APPROVED', ...o });
    await mk('Cheap', { pricePerHour: 10, rating: 3, verified: true });
    await mk('Pricey', { pricePerHour: 90, rating: 5, verified: false });
    await mk('Mid', { pricePerHour: 40, rating: 4, verified: true });

    const v = await request(app).get('/api/facilities?verified=true');
    expect(v.body.data.map((f: any) => f.name).sort()).toEqual(['Cheap', 'Mid']);

    const r = await request(app).get('/api/facilities?minRating=4');
    expect(r.body.data.map((f: any) => f.name).sort()).toEqual(['Mid', 'Pricey']);

    const p = await request(app).get('/api/facilities?maxPrice=40&sort=price');
    expect(p.body.data.map((f: any) => f.name)).toEqual(['Cheap', 'Mid']);

    const s = await request(app).get('/api/facilities?sort=rating');
    expect(s.body.data[0].name).toBe('Pricey');

    const bad = await request(app).get('/api/facilities?sort=bogus&minRating=abc');
    expect(bad.status).toBe(200);
    expect(bad.body.data).toHaveLength(3);
  });

  it('filters clubs; sort=price is ignored for clubs; newest works', async () => {
    const owner = await registerUser();
    const mk = (name: string, o: Record<string, unknown>) =>
      Club.create({ name, sports: ['Football'], location: { type: 'Point', coordinates: TUNIS }, owner: owner.user._id, status: 'APPROVED', ...o });
    await mk('Old', { rating: 5, verified: true });
    await new Promise((r) => setTimeout(r, 15));
    await mk('New', { rating: 2, verified: false });

    const v = await request(app).get('/api/clubs?verified=true&minRating=4');
    expect(v.body.data.map((c: any) => c.name)).toEqual(['Old']);
    const n = await request(app).get('/api/clubs?sort=newest');
    expect(n.body.data[0].name).toBe('New');
    const p = await request(app).get('/api/clubs?sort=price');
    expect(p.status).toBe(200);
    expect(p.body.data[0].name).toBe('Old'); // falls back to default rating sort
    const d = await request(app).get('/api/clubs?sort=distance&lat=36.8&lng=10.18');
    expect(d.status).toBe(200);
    expect(d.body.data).toHaveLength(2);
  });

  it('filters activities by verified facility', async () => {
    const org = await registerUser();
    const vf = await Facility.create({ name: 'VF', type: 'Gym', sport: 'Gym', location: { type: 'Point', coordinates: TUNIS }, owner: org.user._id, verified: true });
    const base = { sport: 'Football', organizer: org.user._id, location: { type: 'Point', coordinates: TUNIS }, date: '2030-01-01', startTime: '10:00', endTime: '11:00', maxParticipants: 5 };
    await Activity.create({ ...base, title: 'At verified', facility: vf._id });
    await Activity.create({ ...base, title: 'No facility' });
    const res = await request(app).get('/api/activities?verified=true');
    expect(res.body.data.map((a: any) => a.title)).toEqual(['At verified']);
    const all = await request(app).get('/api/activities?sort=newest');
    expect(all.body.data).toHaveLength(2);
  });
});

describe('Leaderboard filters', () => {
  it('filters by city and sport', async () => {
    const a = await registerUser({ city: 'Sfax' });
    const b = await registerUser({ city: 'Tunis' });
    await User.findByIdAndUpdate(a.user._id, { points: 50, favoriteSports: ['Tennis'] });
    await User.findByIdAndUpdate(b.user._id, { points: 90, favoriteSports: ['Football'] });

    const all = await request(app).get('/api/gamification/leaderboard').set(auth(a.token));
    expect(all.body.data).toHaveLength(2);
    const city = await request(app).get('/api/gamification/leaderboard?city=sfax').set(auth(a.token));
    expect(city.body.data.map((u: any) => u._id)).toEqual([a.user._id]);
    const sport = await request(app).get('/api/gamification/leaderboard?sport=Football').set(auth(a.token));
    expect(sport.body.data.map((u: any) => u._id)).toEqual([b.user._id]);
  });
});

describe('Audit log filters', () => {
  it('filters by action, actor (id/email) and date range', async () => {
    const admin = await registerUser({ email: 'boss.admin@sportconnect.test' });
    await makeAdmin(admin.user._id);
    const adminLogin = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    admin.token = adminLogin.body.data.accessToken;
    const other = await registerUser({ email: 'someone.else@sportconnect.test' });
    await AuditLog.create({ actor: admin.user._id, action: 'club.verify' });
    await AuditLog.create({ actor: other.user._id, action: 'review.delete' });
    await AuditLog.create({ actor: other.user._id, action: 'club.verify', createdAt: new Date('2020-05-10T12:00:00Z') } as any);

    const get = (q: string) => request(app).get(`/api/admin/audit-logs?${q}`).set(auth(admin.token));
    expect((await get('action=review')).body.data).toHaveLength(1);
    expect((await get(`actor=${other.user._id}`)).body.data).toHaveLength(2);
    expect((await get('actor=someone.else')).body.data).toHaveLength(2);
    expect((await get('actor=nobody@x')).body.data).toHaveLength(0);
    expect((await get('from=2020-05-10&to=2020-05-10')).body.data).toHaveLength(1);
    expect((await get('to=2021-01-01')).body.data).toHaveLength(1);
    expect((await get('from=2021-01-01')).body.data).toHaveLength(2);
    expect((await get('')).body.data).toHaveLength(3);
    const denied = await request(app).get('/api/admin/audit-logs').set(auth(other.token));
    expect(denied.status).toBe(403);
  });
});

describe('Club owner dashboard series', () => {
  it('returns zero-filled series and recent items for own data only', async () => {
    const owner = await registerUser();
    await makeOrganizer(owner.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: owner.user.email, password: 'DemoPassword123!' });
    const token = login.body.data.accessToken;
    const customer = await registerUser({ firstName: 'Cora', lastName: 'Client' });
    const stranger = await registerUser();

    const mine = await Facility.create({ name: 'Mine', type: 'Gym', sport: 'Gym', location: { type: 'Point', coordinates: TUNIS }, owner: owner.user._id });
    const theirs = await Facility.create({ name: 'Theirs', type: 'Gym', sport: 'Gym', location: { type: 'Point', coordinates: TUNIS }, owner: stranger.user._id });
    const slot = await Slot.create({ facility: mine._id, date: '2030-01-01', startTime: '09:00', endTime: '10:00', status: 'BOOKED' });
    const slot2 = await Slot.create({ facility: theirs._id, date: '2030-01-01', startTime: '09:00', endTime: '10:00', status: 'BOOKED' });
    await Reservation.create({ user: customer.user._id, facility: mine._id, slot: slot._id, date: '2030-01-01', startTime: '09:00', endTime: '10:00', price: 25, bookingCode: 'SC-2030-000001' });
    await Reservation.create({ user: customer.user._id, facility: theirs._id, slot: slot2._id, date: '2030-01-01', startTime: '09:00', endTime: '10:00', price: 999, bookingCode: 'SC-2030-000002' });
    await Review.create({ user: customer.user._id, targetType: 'Facility', targetId: mine._id, rating: 4, comment: 'Nice' });
    await Review.create({ user: customer.user._id, targetType: 'Facility', targetId: theirs._id, rating: 1, comment: 'Not mine' });

    const res = await request(app).get('/api/club-owner/dashboard').set(auth(token));
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(d.series.revenueByMonth).toHaveLength(6);
    expect(d.series.revenueByMonth[5].month).toBe(new Date().toISOString().slice(0, 7));
    expect(d.series.revenueByMonth[5].revenue).toBe(25);
    expect(d.series.revenueByMonth[0].revenue).toBe(0);
    expect(d.series.bookingsByDay).toHaveLength(30);
    expect(d.series.bookingsByDay[29]).toEqual({ date: new Date().toISOString().slice(0, 10), count: 1 });
    expect(d.recentReservations).toHaveLength(1);
    expect(d.recentReservations[0]).toMatchObject({
      bookingCode: 'SC-2030-000001',
      status: 'CONFIRMED',
      date: '2030-01-01',
      totalPrice: 25,
      user: { firstName: 'Cora', lastName: 'Client' },
      facility: { name: 'Mine' },
    });
    expect(d.recentReviews).toHaveLength(1);
    expect(d.recentReviews[0]).toMatchObject({ rating: 4, comment: 'Nice', user: { firstName: 'Cora' } });
    expect(d.totals.reservations).toBe(1);
  });
});

describe('Messages unread tracking', () => {
  it('counts unread per participant, marks read, ignores own messages, handles legacy docs', async () => {
    const a = await registerUser();
    const b = await registerUser();
    const conv = await request(app).post('/api/messages/conversations').set(auth(a.token)).send({ participantId: b.user._id });
    expect(conv.status).toBe(201);
    const id = conv.body.data._id;

    await request(app).post(`/api/messages/conversations/${id}/messages`).set(auth(a.token)).send({ text: 'hi' });
    await request(app).post(`/api/messages/conversations/${id}/messages`).set(auth(a.token)).send({ text: 'there' });

    const aList = await request(app).get('/api/messages/conversations').set(auth(a.token));
    expect(aList.body.data[0].unreadCount).toBe(0);
    const bList = await request(app).get('/api/messages/conversations').set(auth(b.token));
    expect(bList.body.data[0].unreadCount).toBe(2);
    expect((await request(app).get('/api/messages/unread-count').set(auth(b.token))).body.data).toEqual({ count: 2 });
    expect((await request(app).get('/api/messages/unread-count').set(auth(a.token))).body.data).toEqual({ count: 0 });

    const outsider = await registerUser();
    expect((await request(app).patch(`/api/messages/conversations/${id}/read`).set(auth(outsider.token))).status).toBe(403);

    const read = await request(app).patch(`/api/messages/conversations/${id}/read`).set(auth(b.token));
    expect(read.status).toBe(200);
    expect(read.body.data).toEqual({ unreadCount: 0 });
    expect((await request(app).get('/api/messages/unread-count').set(auth(b.token))).body.data.count).toBe(0);

    await new Promise((r) => setTimeout(r, 10));
    await request(app).post(`/api/messages/conversations/${id}/messages`).set(auth(a.token)).send({ text: 'again' });
    expect((await request(app).get('/api/messages/unread-count').set(auth(b.token))).body.data.count).toBe(1);

    // legacy conversation without lastRead does not break
    const c = await registerUser();
    const legacy = await Conversation.collection.insertOne({
      participants: [new mongoose.Types.ObjectId(b.user._id), new mongoose.Types.ObjectId(c.user._id)],
    });
    await Message.create({ conversation: legacy.insertedId, sender: c.user._id, text: 'old' });
    const total = await request(app).get('/api/messages/unread-count').set(auth(b.token));
    expect(total.status).toBe(200);
    expect(total.body.data.count).toBe(2);
  });
});
