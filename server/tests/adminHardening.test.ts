import request from 'supertest';
import app from '../src/app';
import { registerUser, makeAdmin } from './helpers';
import { FeatureFlag } from '../src/models/FeatureFlag';
import { Facility } from '../src/models/Facility';
import { Slot } from '../src/models/Slot';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('Feature flag enforcement (server-side, not just UI)', () => {
  it('blocks starting a conversation when ENABLE_CHAT is disabled', async () => {
    await FeatureFlag.findOneAndUpdate({ key: 'ENABLE_CHAT' }, { enabled: false }, { upsert: true });

    const a = await registerUser();
    const b = await registerUser();
    const res = await request(app)
      .post('/api/messages/conversations')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ participantId: b.user._id });

    expect(res.status).toBe(403);

    await FeatureFlag.findOneAndUpdate({ key: 'ENABLE_CHAT' }, { enabled: true }, { upsert: true });
  });

  it('allows starting a conversation when ENABLE_CHAT is enabled', async () => {
    await FeatureFlag.findOneAndUpdate({ key: 'ENABLE_CHAT' }, { enabled: true }, { upsert: true });

    const a = await registerUser();
    const b = await registerUser();
    const res = await request(app)
      .post('/api/messages/conversations')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ participantId: b.user._id });

    expect(res.status).toBe(201);
  });
});

describe('User suspension with a reason', () => {
  it('stores and clears the suspension reason, and logs it in the audit trail', async () => {
    const target = await registerUser();
    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const suspendRes = await request(app)
      .patch(`/api/admin/users/${target.user._id}/suspension`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ suspended: true, reason: 'Spam behaviour' });
    expect(suspendRes.status).toBe(200);
    expect(suspendRes.body.data.suspensionReason).toBe('Spam behaviour');

    const auditRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    const entry = auditRes.body.data.find((l: any) => l.action === 'user.suspend' && l.targetId === target.user._id.toString());
    expect(entry).toBeTruthy();
    expect(entry.metadata.reason).toBe('Spam behaviour');

    const reactivateRes = await request(app)
      .patch(`/api/admin/users/${target.user._id}/suspension`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ suspended: false });
    expect(reactivateRes.status).toBe(200);
    expect(reactivateRes.body.data.suspensionReason).toBe('');
  });
});

describe('Admin reservations search', () => {
  it('finds a reservation by booking code and by user name', async () => {
    const owner = await registerUser();
    const facility = await Facility.create({
      name: 'Searchable Facility',
      type: 'Gym',
      sport: 'Gym',
      location: { type: 'Point', coordinates: TUNIS },
      owner: owner.user._id,
      status: 'APPROVED',
    });
    const slot = await Slot.create({ facility: facility._id, date: '2030-01-01', startTime: '09:00', endTime: '10:00', status: 'AVAILABLE' });

    const player = await registerUser({ firstName: 'Zelda', lastName: 'Unique' });
    const bookingRes = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${player.token}`)
      .send({ facilityId: facility._id.toString(), slotId: slot._id.toString() });
    const bookingCode = bookingRes.body.data.bookingCode;

    const admin = await registerUser();
    await makeAdmin(admin.user.id || admin.user._id);
    const login = await request(app).post('/api/auth/login').send({ email: admin.user.email, password: 'DemoPassword123!' });
    const adminToken = login.body.data.accessToken;

    const byCode = await request(app)
      .get('/api/admin/reservations')
      .query({ search: bookingCode })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(byCode.body.data).toHaveLength(1);
    expect(byCode.body.data[0].bookingCode).toBe(bookingCode);

    const byName = await request(app)
      .get('/api/admin/reservations')
      .query({ search: 'Zelda' })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(byName.body.data.some((r: any) => r.bookingCode === bookingCode)).toBe(true);
  });
});
