import { connectDatabase, disconnectDatabase } from '../config/database';
import { logger } from '../utils/logger';
import {
  User,
  Sport,
  Club,
  Facility,
  Slot,
  Activity,
  Reservation,
  Favorite,
  Review,
  Group,
  GroupMember,
  Event,
  Conversation,
  Message,
  Notification,
} from '../models';
import {
  SPORT_DEFS,
  SPORT_IMAGES,
  CLUB_COVER_IMAGES,
  avatarUrl,
  TUNIS_CENTER,
  jitterCoordinates,
  DEMO_USERS,
  FICTIONAL_USERS,
  CLUB_DEFS,
  FACILITY_DEFS,
  ACTIVITY_DEFS,
  EVENT_DEFS,
  GROUP_DEFS,
  randomTimeSlots,
  defaultOpeningHours,
} from './seedData';

const DEMO_PASSWORD = 'DemoPassword123!';

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMany<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function todayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function clearCollections() {
  await Promise.all([
    User.deleteMany({}),
    Sport.deleteMany({}),
    Club.deleteMany({}),
    Facility.deleteMany({}),
    Slot.deleteMany({}),
    Activity.deleteMany({}),
    Reservation.deleteMany({}),
    Favorite.deleteMany({}),
    Review.deleteMany({}),
    Group.deleteMany({}),
    GroupMember.deleteMany({}),
    Event.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Notification.deleteMany({}),
  ]);
}

async function seedSports() {
  const sports = await Sport.insertMany(
    SPORT_DEFS.map((s) => ({ ...s, clubCount: 0, activityCount: 0 })),
  );
  logger.info(`Seeded ${sports.length} sports`);
  return sports;
}

async function seedUsers() {
  const skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];
  const sportsPool = SPORT_DEFS.map((s) => s.name);

  const demo = await Promise.all(
    DEMO_USERS.map((u, i) =>
      User.create({
        ...u,
        password: DEMO_PASSWORD,
        avatar: avatarUrl(i),
        favoriteSports: pickMany(sportsPool, 2),
        skillLevel: pick(skillLevels),
        bio: `${u.firstName} is a SportConnect demo account.`,
      }),
    ),
  );

  const fictional = await Promise.all(
    FICTIONAL_USERS.map((u, i) =>
      User.create({
        ...u,
        email: `${u.firstName.toLowerCase()}.${u.lastName.toLowerCase().replace(/\s+/g, '')}@sportconnect.demo`,
        password: DEMO_PASSWORD,
        avatar: avatarUrl(i + 10),
        favoriteSports: pickMany(sportsPool, 3),
        skillLevel: pick(skillLevels),
        role: i < 4 ? 'ORGANIZER' : 'USER',
        bio: `${u.firstName} loves staying active around ${u.city}.`,
      }),
    ),
  );

  const users = [...demo, ...fictional];
  logger.info(`Seeded ${users.length} users`);
  return users;
}

async function seedClubs(organizers: (typeof User.prototype)[]) {
  const clubs = await Promise.all(
    CLUB_DEFS.map((def, i) => {
      const owner = organizers[i % organizers.length];
      return Club.create({
        name: def.name,
        description: `${def.name} is a welcoming sports venue offering top facilities for ${def.sports.join(', ')} in the Tunis area.`,
        sports: def.sports,
        logo: SPORT_IMAGES[def.sports[0]],
        coverImage: pick(CLUB_COVER_IMAGES),
        photos: pickMany(CLUB_COVER_IMAGES, 3),
        location: { type: 'Point', coordinates: jitterCoordinates(TUNIS_CENTER, 12) },
        address: `${10 + i} Avenue Habib Bourguiba, Tunis`,
        phone: `+216 7${i} 000 ${100 + i}`,
        email: `contact@${def.name.toLowerCase().replace(/\s+/g, '')}.demo`,
        website: `https://${def.name.toLowerCase().replace(/\s+/g, '')}.demo`,
        rating: Number((3.8 + Math.random() * 1.2).toFixed(1)),
        reviewCount: 0,
        openingHours: defaultOpeningHours(),
        amenities: def.amenities,
        priceRange: pick(['FREE', '$', '$$', '$$$']),
        owner: owner._id,
        status: 'APPROVED',
      });
    }),
  );
  logger.info(`Seeded ${clubs.length} clubs`);
  return clubs;
}

async function seedFacilities(organizers: (typeof User.prototype)[], clubs: (typeof Club.prototype)[]) {
  const facilities = await Promise.all(
    FACILITY_DEFS.map((def, i) => {
      const club = Math.random() > 0.3 ? pick(clubs.filter((c) => c.sports.includes(def.sport))) || pick(clubs) : undefined;
      const owner = club ? club.owner : organizers[i % organizers.length]._id;
      return Facility.create({
        name: def.name,
        type: def.type,
        sport: def.sport,
        description: `${def.name} offers a professional-grade ${def.sport.toLowerCase()} setup, open daily.`,
        photos: pickMany(CLUB_COVER_IMAGES, 3),
        location: { type: 'Point', coordinates: jitterCoordinates(TUNIS_CENTER, 15) },
        address: `${20 + i} Rue du Sport, Tunis`,
        capacity: 10 + (i % 3) * 5,
        pricePerHour: 20 + (i % 5) * 10,
        rating: Number((3.5 + Math.random() * 1.5).toFixed(1)),
        reviewCount: 0,
        amenities: pickMany(['Parking', 'Showers', 'Locker rooms', 'WiFi', 'Indoor', 'Floodlights'], 3),
        openingHours: defaultOpeningHours(),
        club: club?._id,
        owner,
        status: 'APPROVED',
      });
    }),
  );
  logger.info(`Seeded ${facilities.length} facilities`);
  return facilities;
}

async function seedSlots(facilities: (typeof Facility.prototype)[]) {
  const allSlots: (typeof Slot.prototype)[] = [];
  for (const facility of facilities) {
    for (const dayOffset of [0, 1, 2]) {
      const date = todayPlus(dayOffset);
      const times = randomTimeSlots();
      const slotsForDay = await Slot.insertMany(
        times.map((t) => ({
          facility: facility._id,
          date,
          startTime: t.startTime,
          endTime: t.endTime,
          status: Math.random() < 0.25 ? 'BOOKED' : Math.random() < 0.1 ? 'UNAVAILABLE' : 'AVAILABLE',
        })),
      );
      allSlots.push(...slotsForDay);
    }
  }
  logger.info(`Seeded ${allSlots.length} slots`);
  return allSlots;
}

async function seedActivities(users: (typeof User.prototype)[], facilities: (typeof Facility.prototype)[]) {
  const activities = await Promise.all(
    ACTIVITY_DEFS.map((def, i) => {
      const organizer = pick(users);
      const facility = pick(facilities.filter((f) => f.sport === def.sport)) || pick(facilities);
      const participantCount = Math.min(def.maxParticipants - 1, 1 + (i % (def.maxParticipants - 1 || 1)));
      const participants = [organizer._id, ...pickMany(users, participantCount).map((u) => u._id)];
      const uniqueParticipants = [...new Set(participants.map((p) => p.toString()))].slice(0, def.maxParticipants);

      return Activity.create({
        title: def.title,
        description: `Join us for ${def.title.toLowerCase()} — all skill levels welcome to connect and play.`,
        sport: def.sport,
        image: SPORT_IMAGES[def.sport],
        organizer: organizer._id,
        facility: facility._id,
        location: facility.location,
        address: facility.address,
        date: todayPlus((i % 10) + 1),
        startTime: '18:00',
        endTime: '19:00',
        maxParticipants: def.maxParticipants,
        participants: uniqueParticipants,
        price: def.sport === 'Yoga' || def.sport === 'Running' ? 0 : 10 + (i % 3) * 5,
        skillLevel: def.skillLevel,
        status: uniqueParticipants.length >= def.maxParticipants ? 'FULL' : 'OPEN',
      });
    }),
  );
  logger.info(`Seeded ${activities.length} activities`);
  return activities;
}

async function seedEvents(users: (typeof User.prototype)[]) {
  const events = await Promise.all(
    EVENT_DEFS.map((def, i) => {
      const organizer = pick(users.filter((u) => u.role !== 'USER')) || pick(users);
      return Event.create({
        title: def.title,
        description: `${def.title} brings the Tunis sports community together for a day of ${def.sport.toLowerCase()}.`,
        sport: def.sport,
        image: SPORT_IMAGES[def.sport],
        organizer: organizer._id,
        location: { type: 'Point', coordinates: jitterCoordinates(TUNIS_CENTER, 10) },
        address: `${30 + i} Avenue de Carthage, Tunis`,
        date: todayPlus(7 + i * 3),
        startTime: '09:00',
        participants: pickMany(users, 3 + (i % 5)).map((u) => u._id),
        maxParticipants: 50 + i * 10,
      });
    }),
  );
  logger.info(`Seeded ${events.length} events`);
  return events;
}

async function seedReservations(users: (typeof User.prototype)[], facilities: (typeof Facility.prototype)[], slots: (typeof Slot.prototype)[]) {
  const bookedSlots = slots.filter((s) => s.status === 'BOOKED').slice(0, 20);
  const reservations = await Promise.all(
    bookedSlots.map((slot) => {
      const facility = facilities.find((f) => f._id.toString() === slot.facility.toString())!;
      const user = pick(users);
      return Reservation.create({
        user: user._id,
        facility: facility._id,
        slot: slot._id,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        price: facility.pricePerHour,
        status: pick(['CONFIRMED', 'CONFIRMED', 'CONFIRMED', 'COMPLETED']),
        paymentStatus: 'DEMO_PAID',
      });
    }),
  );
  logger.info(`Seeded ${reservations.length} reservations`);
  return reservations;
}

async function seedFavorites(users: (typeof User.prototype)[], clubs: (typeof Club.prototype)[], facilities: (typeof Facility.prototype)[], activities: (typeof Activity.prototype)[], events: (typeof Event.prototype)[]) {
  const targets: Array<{ targetType: string; targetId: any }> = [
    ...clubs.map((c) => ({ targetType: 'Club', targetId: c._id })),
    ...facilities.map((f) => ({ targetType: 'Facility', targetId: f._id })),
    ...activities.map((a) => ({ targetType: 'Activity', targetId: a._id })),
    ...events.map((e) => ({ targetType: 'Event', targetId: e._id })),
  ];

  const seen = new Set<string>();
  const favorites: Array<{ user: any; targetType: string; targetId: any }> = [];
  let attempts = 0;
  while (favorites.length < 30 && attempts < 300) {
    attempts += 1;
    const user = pick(users);
    const target = pick(targets);
    const key = `${user._id}-${target.targetType}-${target.targetId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    favorites.push({ user: user._id, ...target });
  }

  await Favorite.insertMany(favorites);
  logger.info(`Seeded ${favorites.length} favorites`);
}

async function seedReviews(users: (typeof User.prototype)[], clubs: (typeof Club.prototype)[], facilities: (typeof Facility.prototype)[]) {
  const comments = [
    'Great experience, highly recommend!',
    'Clean facilities and friendly staff.',
    'Good value for the price.',
    'Will definitely come back.',
    'Nice atmosphere and well maintained.',
    'Could be better organized but overall solid.',
  ];

  const targets: Array<{ targetType: 'Club' | 'Facility'; targetId: any }> = [
    ...clubs.map((c) => ({ targetType: 'Club' as const, targetId: c._id })),
    ...facilities.map((f) => ({ targetType: 'Facility' as const, targetId: f._id })),
  ];

  const seen = new Set<string>();
  const reviewDocs: Array<{ user: any; targetType: string; targetId: any; rating: number; comment: string }> = [];
  let attempts = 0;
  while (reviewDocs.length < 30 && attempts < 300) {
    attempts += 1;
    const user = pick(users);
    const target = pick(targets);
    const key = `${user._id}-${target.targetType}-${target.targetId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    reviewDocs.push({
      user: user._id,
      ...target,
      rating: 3 + Math.floor(Math.random() * 3),
      comment: pick(comments),
    });
  }

  await Review.insertMany(reviewDocs);

  for (const target of targets) {
    const targetReviews = reviewDocs.filter((r) => r.targetId.toString() === target.targetId.toString());
    if (!targetReviews.length) continue;
    const avg = targetReviews.reduce((sum, r) => sum + r.rating, 0) / targetReviews.length;
    const update = { rating: Math.round(avg * 10) / 10, reviewCount: targetReviews.length };
    if (target.targetType === 'Club') await Club.findByIdAndUpdate(target.targetId, update);
    else await Facility.findByIdAndUpdate(target.targetId, update);
  }

  logger.info(`Seeded ${reviewDocs.length} reviews`);
}

async function seedGroups(users: (typeof User.prototype)[]) {
  for (const def of GROUP_DEFS) {
    const owner = pick(users);
    const group = await Group.create({
      name: def.name,
      description: `${def.name} — a community of ${def.sport.toLowerCase()} enthusiasts meeting regularly around Tunis.`,
      sport: def.sport,
      image: SPORT_IMAGES[def.sport],
      city: 'Tunis',
      owner: owner._id,
      memberCount: 0,
    });

    const members = [owner, ...pickMany(users, 4 + Math.floor(Math.random() * 5))];
    const uniqueMembers = [...new Map(members.map((m) => [m._id.toString(), m])).values()];

    await GroupMember.insertMany(
      uniqueMembers.map((m) => ({
        group: group._id,
        user: m._id,
        role: m._id.toString() === owner._id.toString() ? 'ADMIN' : 'MEMBER',
      })),
    );

    group.memberCount = uniqueMembers.length;
    await group.save();
  }
  logger.info(`Seeded ${GROUP_DEFS.length} groups`);
}

async function seedNotifications(users: (typeof User.prototype)[]) {
  const templates: Array<{ type: string; title: string; body: string }> = [
    { type: 'RESERVATION_CONFIRMED', title: 'Booking confirmed', body: 'Your reservation has been confirmed.' },
    { type: 'RESERVATION_CANCELLED', title: 'Booking cancelled', body: 'Your reservation has been cancelled.' },
    { type: 'ACTIVITY_SOON', title: 'Activity starts soon', body: 'Your activity starts tomorrow.' },
    { type: 'ACTIVITY_FULL', title: 'Activity is full', body: 'Your activity has reached its max participants.' },
    { type: 'NEW_MESSAGE', title: 'New message', body: 'You have a new message.' },
    { type: 'NEW_EVENT', title: 'New event near you', body: 'A new sports event was just added near you.' },
    { type: 'ACTIVITY_REMINDER', title: 'Activity reminder', body: 'Your activity starts in 1 hour.' },
    { type: 'REVIEW_PUBLISHED', title: 'Review published', body: 'Your review has been published.' },
  ];

  const notifications = Array.from({ length: 20 }, () => {
    const user = pick(users);
    const t = pick(templates);
    return { user: user._id, ...t, read: Math.random() > 0.5 };
  });

  await Notification.insertMany(notifications);
  logger.info(`Seeded ${notifications.length} notifications`);
}

async function seedMessaging(users: (typeof User.prototype)[]) {
  for (let i = 0; i < 5; i += 1) {
    const [a, b] = pickMany(users, 2);
    const conversation = await Conversation.create({ participants: [a._id, b._id] });
    const texts = [
      'Hey, are you joining the activity this weekend?',
      'Yes! Looking forward to it.',
      'Great, see you there.',
      'Do you know if the facility has parking?',
    ];
    let lastMessage = '';
    for (const text of pickMany(texts, 2 + (i % 3))) {
      const sender = Math.random() > 0.5 ? a : b;
      await Message.create({ conversation: conversation._id, sender: sender._id, text, readBy: [sender._id] });
      lastMessage = text;
    }
    conversation.lastMessage = lastMessage;
    conversation.lastMessageAt = new Date();
    await conversation.save();
  }
  logger.info('Seeded 5 conversations with messages');
}

async function updateSportCounts(clubs: (typeof Club.prototype)[], activities: (typeof Activity.prototype)[]) {
  for (const sportDef of SPORT_DEFS) {
    const clubCount = clubs.filter((c) => c.sports.includes(sportDef.name)).length;
    const activityCount = activities.filter((a) => a.sport === sportDef.name).length;
    await Sport.updateOne({ name: sportDef.name }, { clubCount, activityCount });
  }
}

async function run() {
  await connectDatabase();
  logger.info('Clearing existing collections...');
  await clearCollections();

  await seedSports();
  const users = await seedUsers();
  const organizers = users.filter((u) => u.role === 'ORGANIZER' || u.role === 'ADMIN');

  const clubs = await seedClubs(organizers);
  const facilities = await seedFacilities(organizers, clubs);
  const slots = await seedSlots(facilities);
  const activities = await seedActivities(users, facilities);
  const events = await seedEvents(users);

  await seedReservations(users, facilities, slots);
  await seedFavorites(users, clubs, facilities, activities, events);
  await seedReviews(users, clubs, facilities);
  await seedGroups(users);
  await seedNotifications(users);
  await seedMessaging(users);
  await updateSportCounts(clubs, activities);

  logger.info('Seed complete.');
  logger.info('Demo accounts:');
  DEMO_USERS.forEach((u) => logger.info(`  ${u.role}: ${u.email} / ${DEMO_PASSWORD}`));

  await disconnectDatabase();
  process.exit(0);
}

run().catch((err) => {
  logger.error('Seed failed', err);
  process.exit(1);
});
