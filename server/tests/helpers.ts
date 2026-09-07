import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/User';

export async function registerUser(overrides: Partial<Record<string, string>> = {}) {
  const email = overrides.email || `user${Date.now()}${Math.random()}@sportconnect.test`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      firstName: 'Alex',
      lastName: 'Martin',
      email,
      password: 'DemoPassword123!',
      confirmPassword: 'DemoPassword123!',
      city: 'Tunis',
      ...overrides,
    });
  return {
    token: res.body.data?.accessToken as string,
    refreshToken: res.body.data?.refreshToken as string,
    user: res.body.data?.user,
  };
}

export async function makeAdmin(userId: string) {
  await User.findByIdAndUpdate(userId, { role: 'ADMIN' });
}

export async function makeOrganizer(userId: string) {
  await User.findByIdAndUpdate(userId, { role: 'ORGANIZER' });
}
