import request from 'supertest';
import app from '../src/app';
import { registerUser } from './helpers';

const TUNIS: [number, number] = [10.1815, 36.8065];

async function createActivity(token: string, maxParticipants = 2) {
  return request(app)
    .post('/api/activities')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Football 5v5',
      sport: 'Football',
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-01',
      startTime: '18:00',
      endTime: '19:00',
      maxParticipants,
    });
}

describe('Activities', () => {
  it('creates an activity with the organizer auto-joined', async () => {
    const { token } = await registerUser();
    const res = await createActivity(token);
    expect(res.status).toBe(201);
    expect(res.body.data.participants).toHaveLength(1);
  });

  it('lets another user join an activity', async () => {
    const organizer = await registerUser();
    const created = await createActivity(organizer.token, 2);

    const joiner = await registerUser();
    const res = await request(app)
      .post(`/api/activities/${created.body.data._id}/join`)
      .set('Authorization', `Bearer ${joiner.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.participants).toHaveLength(2);
  });

  it('lets a participant leave an activity', async () => {
    const organizer = await registerUser();
    const created = await createActivity(organizer.token, 2);
    const joiner = await registerUser();
    await request(app)
      .post(`/api/activities/${created.body.data._id}/join`)
      .set('Authorization', `Bearer ${joiner.token}`);

    const res = await request(app)
      .delete(`/api/activities/${created.body.data._id}/leave`)
      .set('Authorization', `Bearer ${joiner.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.participants).toHaveLength(1);
  });

  it('enforces the maxParticipants capacity limit', async () => {
    const organizer = await registerUser();
    const created = await createActivity(organizer.token, 1);

    const joiner = await registerUser();
    const res = await request(app)
      .post(`/api/activities/${created.body.data._id}/join`)
      .set('Authorization', `Bearer ${joiner.token}`);

    expect(res.status).toBe(409);
  });

  it('prevents joining the same activity twice', async () => {
    const organizer = await registerUser();
    const created = await createActivity(organizer.token, 5);

    const res = await request(app)
      .post(`/api/activities/${created.body.data._id}/join`)
      .set('Authorization', `Bearer ${organizer.token}`);

    expect(res.status).toBe(409);
  });
});
