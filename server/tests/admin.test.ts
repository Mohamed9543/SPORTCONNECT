import request from 'supertest';
import app from '../src/app';
import { registerUser, makeAdmin } from './helpers';

describe('Admin authorization', () => {
  it('rejects a plain user from the admin dashboard', async () => {
    const { token } = await registerUser();
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('allows an admin to view dashboard stats', async () => {
    const { token, user } = await registerUser();
    await makeAdmin(user.id || user._id);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'DemoPassword123!' });

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.totals).toHaveProperty('users');
  });
});
