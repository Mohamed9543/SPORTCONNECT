import request from 'supertest';
import app from '../src/app';
import { registerUser } from './helpers';
import { Activity } from '../src/models/Activity';
import { Group } from '../src/models/Group';
import { GroupMember } from '../src/models/GroupMember';

const TUNIS: [number, number] = [10.1815, 36.8065];

describe('My activities', () => {
  it('returns activities the user organizes or has joined, and excludes others', async () => {
    const organizer = await registerUser();
    const organized = await Activity.create({
      title: 'Organized by me',
      sport: 'Football',
      organizer: organizer.user._id,
      participants: [organizer.user._id],
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-01',
      startTime: '09:00',
      endTime: '10:00',
      maxParticipants: 10,
    });

    const other = await registerUser();
    const joined = await Activity.create({
      title: 'Joined by me',
      sport: 'Tennis',
      organizer: other.user._id,
      participants: [other.user._id, organizer.user._id],
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-02',
      startTime: '10:00',
      endTime: '11:00',
      maxParticipants: 10,
    });

    await Activity.create({
      title: 'Not mine',
      sport: 'Basketball',
      organizer: other.user._id,
      participants: [other.user._id],
      location: { type: 'Point', coordinates: TUNIS },
      date: '2030-01-03',
      startTime: '11:00',
      endTime: '12:00',
      maxParticipants: 10,
    });

    const res = await request(app).get('/api/activities/mine').set('Authorization', `Bearer ${organizer.token}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.map((a: any) => a._id);
    expect(ids).toContain(organized._id.toString());
    expect(ids).toContain(joined._id.toString());
    expect(ids).toHaveLength(2);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/activities/mine');
    expect(res.status).toBe(401);
  });
});

describe('My groups', () => {
  it('returns only groups the user is a member of', async () => {
    const owner = await registerUser();
    const group = await Group.create({ name: 'My Group', sport: 'Padel', owner: owner.user._id, memberCount: 1 });
    await GroupMember.create({ group: group._id, user: owner.user._id, role: 'ADMIN' });

    await Group.create({ name: 'Not my group', sport: 'Yoga', owner: owner.user._id, memberCount: 0 });

    const res = await request(app).get('/api/groups/mine').set('Authorization', `Bearer ${owner.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]._id).toBe(group._id.toString());
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/groups/mine');
    expect(res.status).toBe(401);
  });
});
