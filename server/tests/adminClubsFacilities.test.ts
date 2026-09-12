import request from 'supertest';
import app from '../src/app';
import { registerUser, makeAdmin } from './helpers';
import { Club } from '../src/models/Club';
import { Facility } from '../src/models/Facility';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Admin clubs/facilities listing sees every status', () => {
  it('GET /admin/clubs returns PENDING and REJECTED clubs, unlike the public /clubs endpoint', async () => {
    const owner = await registerUser();
    const pending = await Club.create({
      name: 'Pending Club',
      sports: ['Football'],
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'PENDING',
    });
    const rejected = await Club.create({
      name: 'Rejected Club',
      sports: ['Tennis'],
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'REJECTED',
    });

    const publicRes = await request(app).get('/api/clubs');
    const publicIds = publicRes.body.data.map((c: any) => c._id);
    expect(publicIds).not.toContain(pending._id.toString());
    expect(publicIds).not.toContain(rejected._id.toString());

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });

    const adminRes = await request(app)
      .get('/api/admin/clubs')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(adminRes.status).toBe(200);
    const adminIds = adminRes.body.data.map((c: any) => c._id);
    expect(adminIds).toContain(pending._id.toString());
    expect(adminIds).toContain(rejected._id.toString());
  });

  it('GET /admin/facilities returns PENDING facilities and supports search', async () => {
    const owner = await registerUser();
    await Facility.create({
      name: 'Unique Padel Arena',
      type: 'Gym',
      sport: 'Padel',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'PENDING',
    });

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const all = await request(app).get('/api/admin/facilities').set('Authorization', `Bearer ${adminToken}`);
    expect(all.body.data.some((f: any) => f.name === 'Unique Padel Arena')).toBe(true);

    const search = await request(app)
      .get('/api/admin/facilities')
      .query({ search: 'Unique Padel' })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(search.body.data).toHaveLength(1);
  });

  it('rejects both endpoints without an admin role', async () => {
    const [clubsRes, facilitiesRes] = await Promise.all([
      request(app).get('/api/admin/clubs'),
      request(app).get('/api/admin/facilities'),
    ]);
    expect(clubsRes.status).toBe(401);
    expect(facilitiesRes.status).toBe(401);
  });
});
