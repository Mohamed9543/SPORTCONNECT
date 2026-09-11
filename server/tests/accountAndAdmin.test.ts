import request from 'supertest';
import app from '../src/app';
import { registerUser, makeAdmin, makeOrganizer } from './helpers';
import { User } from '../src/models/User';
import { Favorite } from '../src/models/Favorite';
import { AuditLog } from '../src/models/AuditLog';
import { Facility } from '../src/models/Facility';
import { Review } from '../src/models/Review';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Account data export and deletion', () => {
  it('exports my data as a single document', async () => {
    const { token } = await registerUser();
    const res = await request(app).get('/api/users/me/export').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.profile.email).toBeDefined();
    expect(res.body.profile.password).toBeUndefined();
    expect(Array.isArray(res.body.reservations)).toBe(true);
  });

  it('rejects account deletion with the wrong password', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'WrongPassword1!' });
    expect(res.status).toBe(401);
  });

  it('deletes the account and its favorites with the correct password', async () => {
    const { token, user } = await registerUser({ password: 'CorrectPass123!', confirmPassword: 'CorrectPass123!' });
    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'Deletable Fav Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });
    await request(app)
      .post('/api/favorites')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetType: 'Facility', targetId: facility._id.toString() });

    const res = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'CorrectPass123!' });
    expect(res.status).toBe(200);

    const deletedUser = await User.findById(user._id || user.id);
    expect(deletedUser).toBeNull();
    const remainingFavorites = await Favorite.find({ user: user._id || user.id });
    expect(remainingFavorites).toHaveLength(0);
  });
});

describe('Admin audit logs', () => {
  it('records an audit entry when an admin suspends a user', async () => {
    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const target = await registerUser();

    await request(app)
      .patch(`/api/admin/users/${target.user._id}/suspension`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ suspended: true });

    const logsRes = await request(app).get('/api/admin/audit-logs').set('Authorization', `Bearer ${adminToken}`);
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.data.some((l: any) => l.action === 'user.suspend')).toBe(true);

    const dbLog = await AuditLog.findOne({ action: 'user.suspend' });
    expect(dbLog).not.toBeNull();
  });

  it('lists reviews and reservations for admin moderation', async () => {
    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const owner = await registerUser();
    await makeOrganizer(owner.user.id || owner.user._id);
    const facility = await Facility.create({
      name: 'Reviewed Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });
    const reviewer = await registerUser();
    await Review.create({ user: reviewer.user._id, targetType: 'Facility', targetId: facility._id, rating: 4, comment: 'Nice' });

    const reviewsRes = await request(app).get('/api/admin/reviews').set('Authorization', `Bearer ${adminToken}`);
    expect(reviewsRes.status).toBe(200);
    expect(reviewsRes.body.data.length).toBeGreaterThanOrEqual(1);

    const reservationsRes = await request(app).get('/api/admin/reservations').set('Authorization', `Bearer ${adminToken}`);
    expect(reservationsRes.status).toBe(200);
  });

  it('rejects a plain user from audit logs, reviews and reservations admin endpoints', async () => {
    const { token } = await registerUser();
    const res1 = await request(app).get('/api/admin/audit-logs').set('Authorization', `Bearer ${token}`);
    const res2 = await request(app).get('/api/admin/reviews').set('Authorization', `Bearer ${token}`);
    const res3 = await request(app).get('/api/admin/reservations').set('Authorization', `Bearer ${token}`);
    expect(res1.status).toBe(403);
    expect(res2.status).toBe(403);
    expect(res3.status).toBe(403);
  });
});
