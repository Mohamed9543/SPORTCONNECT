import request from 'supertest';
import app from '../src/app';
import { registerUser } from './helpers';

describe('Auth', () => {
  it('registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'Sarah',
      lastName: 'Ben Ali',
      email: 'sarah@sportconnect.test',
      password: 'DemoPassword123!',
      confirmPassword: 'DemoPassword123!',
      city: 'Tunis',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe('sarah@sportconnect.test');
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('logs in with correct credentials', async () => {
    await registerUser({ email: 'login@sportconnect.test' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@sportconnect.test', password: 'DemoPassword123!' });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('rejects an invalid password', async () => {
    await registerUser({ email: 'wrongpass@sportconnect.test' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrongpass@sportconnect.test', password: 'WrongPassword1!' });

    expect(res.status).toBe(401);
  });

  it('blocks protected routes without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('allows access to protected routes with a valid token', async () => {
    const { token } = await registerUser({ email: 'me@sportconnect.test' });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('me@sportconnect.test');
  });
});
