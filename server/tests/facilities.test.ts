import request from 'supertest';
import app from '../src/app';
import { registerUser, makeOrganizer } from './helpers';

const TUNIS: [number, number] = [10.1815, 36.8065];
const FAR_AWAY: [number, number] = [2.3522, 48.8566]; // Paris

async function createFacility(token: string, coordinates: [number, number], name = 'City Football Arena') {
  return request(app)
    .post('/api/facilities')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name,
      type: 'Football Field',
      sport: 'Football',
      description: 'A great pitch',
      location: { type: 'Point', coordinates },
      pricePerHour: 40,
    });
}

describe('Facilities', () => {
  it('creates a facility as an organizer', async () => {
    const { token, user } = await registerUser();
    await makeOrganizer(user.id || user._id);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'DemoPassword123!' });

    const res = await createFacility(login.body.data.accessToken, TUNIS);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('City Football Arena');
  });

  it('rejects facility creation for a plain user', async () => {
    const { token } = await registerUser();
    const res = await createFacility(token, TUNIS);
    expect(res.status).toBe(403);
  });

  it('reads a facility by id', async () => {
    const { user } = await registerUser();
    await makeOrganizer(user.id || user._id);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'DemoPassword123!' });
    const created = await createFacility(login.body.data.accessToken, TUNIS);

    const res = await request(app).get(`/api/facilities/${created.body.data._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('City Football Arena');
  });

  it('updates and deletes a facility owned by the requester', async () => {
    const { user } = await registerUser();
    await makeOrganizer(user.id || user._id);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'DemoPassword123!' });
    const token = login.body.data.accessToken;
    const created = await createFacility(token, TUNIS);

    const updateRes = await request(app)
      .put(`/api/facilities/${created.body.data._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ pricePerHour: 55 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.pricePerHour).toBe(55);

    const deleteRes = await request(app)
      .delete(`/api/facilities/${created.body.data._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);
  });

  it('finds nearby facilities with geo search and excludes far away ones', async () => {
    const { user } = await registerUser();
    await makeOrganizer(user.id || user._id);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'DemoPassword123!' });
    const token = login.body.data.accessToken;

    await createFacility(token, TUNIS, 'Near Facility');
    await createFacility(token, FAR_AWAY, 'Far Facility');

    const res = await request(app)
      .get('/api/facilities')
      .query({ lat: TUNIS[1], lng: TUNIS[0], distance: 25 });

    expect(res.status).toBe(200);
    const names = res.body.data.map((f: any) => f.name);
    expect(names).toContain('Near Facility');
    expect(names).not.toContain('Far Facility');
  });
});
