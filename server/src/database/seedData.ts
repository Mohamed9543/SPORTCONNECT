export const SPORT_DEFS = [
  { name: 'Football', description: 'Team football matches and pickup games.', icon: '⚽', color: '#16A34A' },
  { name: 'Basketball', description: 'Indoor and outdoor basketball courts and games.', icon: '🏀', color: '#EA580C' },
  { name: 'Tennis', description: 'Singles and doubles tennis courts and lessons.', icon: '🎾', color: '#65A30D' },
  { name: 'Padel', description: 'Fast-growing racket sport played in pairs.', icon: '🎾', color: '#0D9488' },
  { name: 'Running', description: 'Group runs, tracks and running clubs.', icon: '🏃', color: '#DC2626' },
  { name: 'Swimming', description: 'Pools and swim training sessions.', icon: '🏊', color: '#0284C7' },
  { name: 'Cycling', description: 'Road and group cycling rides.', icon: '🚴', color: '#CA8A04' },
  { name: 'Volleyball', description: 'Indoor and beach volleyball.', icon: '🏐', color: '#7C3AED' },
  { name: 'Gym', description: 'Strength training and fitness gyms.', icon: '🏋️', color: '#475569' },
  { name: 'Yoga', description: 'Yoga and mindfulness sessions.', icon: '🧘', color: '#DB2777' },
  { name: 'Martial Arts', description: 'Boxing, karate, judo and more.', icon: '🥋', color: '#B91C1C' },
  { name: 'Other', description: 'Other sports and activities.', icon: '🏅', color: '#6B7280' },
];

// Photo IDs are real, publicly served Unsplash images (via images.unsplash.com), not placeholder domains.
export const SPORT_IMAGES: Record<string, string> = {
  Football: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800',
  Basketball: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800',
  Tennis: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800',
  Padel: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800',
  Running: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=800',
  Swimming: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800',
  Cycling: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800',
  Volleyball: 'https://images.unsplash.com/photo-1592656094267-764a45160876?w=800',
  Gym: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
  Yoga: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
  'Martial Arts': 'https://images.unsplash.com/photo-1555597673-b21d5c935865?w=800',
  Other: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800',
};

export const CLUB_COVER_IMAGES = [
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200',
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200',
  'https://images.unsplash.com/photo-1487466365202-1afdb86c764e?w=1200',
  'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1200',
  'https://images.unsplash.com/photo-1524594152303-9fd13543fe57?w=1200',
];

export function avatarUrl(seed: number): string {
  return `https://i.pravatar.cc/300?img=${(seed % 70) + 1}`;
}

// Tunis-area base coordinates, used to scatter demo locations realistically.
export const TUNIS_CENTER: [number, number] = [10.1815, 36.8065];

export function jitterCoordinates(base: [number, number], km = 8): [number, number] {
  const [lng, lat] = base;
  const dLat = (Math.random() - 0.5) * (km / 111);
  const dLng = (Math.random() - 0.5) * (km / (111 * Math.cos((lat * Math.PI) / 180)));
  return [Number((lng + dLng).toFixed(6)), Number((lat + dLat).toFixed(6))];
}

export const DEMO_USERS = [
  { firstName: 'Admin', lastName: 'SportConnect', email: 'admin@sportconnect.demo', role: 'ADMIN', city: 'Tunis' },
  { firstName: 'Demo', lastName: 'User', email: 'user@sportconnect.demo', role: 'USER', city: 'Tunis' },
  { firstName: 'Demo', lastName: 'Organizer', email: 'organizer@sportconnect.demo', role: 'ORGANIZER', city: 'Tunis' },
];

export const FICTIONAL_USERS = [
  { firstName: 'Alex', lastName: 'Martin', city: 'Tunis' },
  { firstName: 'Sarah', lastName: 'Ben Ali', city: 'Tunis' },
  { firstName: 'Youssef', lastName: 'Karim', city: 'Ariana' },
  { firstName: 'Emma', lastName: 'Wilson', city: 'Tunis' },
  { firstName: 'Adam', lastName: 'Haddad', city: 'La Marsa' },
  { firstName: 'Sami', lastName: 'Trabelsi', city: 'Tunis' },
  { firstName: 'Lina', lastName: 'Mansour', city: 'Carthage' },
  { firstName: 'Daniel', lastName: 'Carter', city: 'Tunis' },
  { firstName: 'Nour', lastName: 'Ben Salem', city: 'Ariana' },
  { firstName: 'Lucas', lastName: 'Martin', city: 'Tunis' },
  { firstName: 'Ines', lastName: 'Gharbi', city: 'La Marsa' },
  { firstName: 'Karim', lastName: 'Jebali', city: 'Tunis' },
];

export const CLUB_DEFS = [
  { name: 'Tunis Football Academy', sports: ['Football'], amenities: ['Parking', 'Showers', 'Locker rooms'] },
  { name: 'Carthage Tennis Club', sports: ['Tennis'], amenities: ['Parking', 'WiFi', 'Pro shop'] },
  { name: 'Northside Basketball Club', sports: ['Basketball'], amenities: ['Indoor', 'Showers'] },
  { name: 'Tunis Padel Center', sports: ['Padel'], amenities: ['Indoor', 'Parking', 'WiFi'] },
  { name: 'Urban Running Club', sports: ['Running'], amenities: ['Water stations', 'Lockers'] },
  { name: 'Blue Wave Swimming Club', sports: ['Swimming'], amenities: ['Indoor', 'Showers', 'Lockers'] },
  { name: 'City Football Club', sports: ['Football'], amenities: ['Indoor', 'Parking', 'Showers', 'WiFi'] },
  { name: 'Carthage Cycling Team', sports: ['Cycling'], amenities: ['Bike racks', 'Water stations'] },
  { name: 'Lakeside Volleyball Club', sports: ['Volleyball'], amenities: ['Indoor', 'Showers'] },
  { name: 'Prime Fitness Gym', sports: ['Gym'], amenities: ['Parking', 'Showers', 'Lockers', 'WiFi'] },
  { name: 'Serenity Yoga Studio', sports: ['Yoga'], amenities: ['WiFi', 'Mats provided'] },
  { name: 'Tunis Martial Arts Academy', sports: ['Martial Arts'], amenities: ['Showers', 'Lockers'] },
  { name: 'Ariana Sports Complex', sports: ['Football', 'Basketball'], amenities: ['Parking', 'Indoor', 'Showers'] },
  { name: 'Marsa Beach Volleyball', sports: ['Volleyball'], amenities: ['Beach access', 'Showers'] },
  { name: 'Carthage Multisport Club', sports: ['Tennis', 'Padel', 'Gym'], amenities: ['Parking', 'WiFi', 'Pro shop'] },
];

export const FACILITY_DEFS: Array<{ name: string; type: string; sport: string }> = [
  { name: 'City Football Arena', type: 'Football Field', sport: 'Football' },
  { name: 'Carthage Tennis Courts', type: 'Tennis Court', sport: 'Tennis' },
  { name: 'Downtown Padel Club', type: 'Padel Court', sport: 'Padel' },
  { name: 'Olympic Swimming Center', type: 'Swimming Pool', sport: 'Swimming' },
  { name: 'Urban Basketball Court', type: 'Basketball Court', sport: 'Basketball' },
  { name: 'Central Sports Complex', type: 'Football Field', sport: 'Football' },
  { name: 'Riverside Running Track', type: 'Running Track', sport: 'Running' },
  { name: 'Lakeside Volleyball Court', type: 'Volleyball Court', sport: 'Volleyball' },
  { name: 'Prime Fitness Studio', type: 'Gym', sport: 'Gym' },
  { name: 'Ariana Football Pitch', type: 'Football Field', sport: 'Football' },
  { name: 'Marsa Tennis Club', type: 'Tennis Court', sport: 'Tennis' },
  { name: 'Northside Padel Arena', type: 'Padel Court', sport: 'Padel' },
  { name: 'Blue Wave Pool', type: 'Swimming Pool', sport: 'Swimming' },
  { name: 'Carthage Basketball Hall', type: 'Basketball Court', sport: 'Basketball' },
  { name: 'Downtown Running Loop', type: 'Running Track', sport: 'Running' },
  { name: 'Sunset Volleyball Court', type: 'Volleyball Court', sport: 'Volleyball' },
  { name: 'Elite Gym Center', type: 'Gym', sport: 'Gym' },
  { name: 'La Marsa Football Field', type: 'Football Field', sport: 'Football' },
  { name: 'Ariana Tennis Courts', type: 'Tennis Court', sport: 'Tennis' },
  { name: 'City Padel Courts', type: 'Padel Court', sport: 'Padel' },
  { name: 'Carthage Swimming Pool', type: 'Swimming Pool', sport: 'Swimming' },
  { name: 'Northside Basketball Arena', type: 'Basketball Court', sport: 'Basketball' },
  { name: 'Green Park Running Track', type: 'Running Track', sport: 'Running' },
  { name: 'Beachside Volleyball Court', type: 'Volleyball Court', sport: 'Volleyball' },
  { name: 'Iron Gym', type: 'Gym', sport: 'Gym' },
  { name: 'Tunis Central Football Arena', type: 'Football Field', sport: 'Football' },
  { name: 'Lafayette Tennis Club', type: 'Tennis Court', sport: 'Tennis' },
  { name: 'Riverside Padel Club', type: 'Padel Court', sport: 'Padel' },
  { name: 'Aqua Sports Pool', type: 'Swimming Pool', sport: 'Swimming' },
  { name: 'Metro Basketball Court', type: 'Basketball Court', sport: 'Basketball' },
];

export const ACTIVITY_DEFS = [
  { title: 'Friday Football 5v5', sport: 'Football', skillLevel: 'Intermediate', maxParticipants: 10 },
  { title: 'Saturday Morning Run', sport: 'Running', skillLevel: 'Beginner', maxParticipants: 20 },
  { title: 'Beginner Tennis Session', sport: 'Tennis', skillLevel: 'Beginner', maxParticipants: 4 },
  { title: 'Padel Night', sport: 'Padel', skillLevel: 'Intermediate', maxParticipants: 4 },
  { title: 'Sunday Cycling Group', sport: 'Cycling', skillLevel: 'Intermediate', maxParticipants: 15 },
  { title: 'Basketball Pickup Game', sport: 'Basketball', skillLevel: 'Advanced', maxParticipants: 10 },
  { title: 'Morning Yoga', sport: 'Yoga', skillLevel: 'Beginner', maxParticipants: 12 },
  { title: 'Swimming Training', sport: 'Swimming', skillLevel: 'Advanced', maxParticipants: 8 },
  { title: 'Football 5v5', sport: 'Football', skillLevel: 'Intermediate', maxParticipants: 10 },
  { title: 'Volleyball Pickup', sport: 'Volleyball', skillLevel: 'Intermediate', maxParticipants: 12 },
  { title: 'Karate Sparring Session', sport: 'Martial Arts', skillLevel: 'Advanced', maxParticipants: 10 },
  { title: 'Evening Gym Session', sport: 'Gym', skillLevel: 'Beginner', maxParticipants: 15 },
  { title: 'Advanced Tennis Match', sport: 'Tennis', skillLevel: 'Advanced', maxParticipants: 4 },
  { title: 'Weekend Cycling Ride', sport: 'Cycling', skillLevel: 'Beginner', maxParticipants: 20 },
  { title: 'Padel Doubles Tournament Prep', sport: 'Padel', skillLevel: 'Professional', maxParticipants: 4 },
];

export const EVENT_DEFS = [
  { title: 'Tunis 10K Run', sport: 'Running' },
  { title: 'Carthage Padel Open', sport: 'Padel' },
  { title: 'Summer Football Cup', sport: 'Football' },
  { title: 'Community Basketball Tournament', sport: 'Basketball' },
  { title: 'Charity Cycling Ride', sport: 'Cycling' },
  { title: 'Tunis Running Challenge', sport: 'Running' },
  { title: 'Beach Volleyball Championship', sport: 'Volleyball' },
  { title: 'Tennis Open Tunis', sport: 'Tennis' },
  { title: 'Swimming Gala', sport: 'Swimming' },
  { title: 'Martial Arts Showcase', sport: 'Martial Arts' },
];

export const GROUP_DEFS = [
  { name: 'Tunis Football Players', sport: 'Football' },
  { name: 'Weekend Runners', sport: 'Running' },
  { name: 'Padel Tunisia', sport: 'Padel' },
  { name: 'Basketball Lovers', sport: 'Basketball' },
  { name: 'Cycling Group', sport: 'Cycling' },
  { name: 'Tennis Enthusiasts', sport: 'Tennis' },
  { name: 'Yoga Community', sport: 'Yoga' },
  { name: 'Swim Squad', sport: 'Swimming' },
  { name: 'Volleyball Crew', sport: 'Volleyball' },
  { name: 'Martial Arts Circle', sport: 'Martial Arts' },
];

export function randomTimeSlots(): Array<{ startTime: string; endTime: string }> {
  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  return hours.map((h) => ({ startTime: `${String(h).padStart(2, '0')}:00`, endTime: `${String(h + 1).padStart(2, '0')}:00` }));
}

export function defaultOpeningHours() {
  const weekday = { open: '08:00', close: '23:00' };
  return {
    monday: weekday,
    tuesday: weekday,
    wednesday: weekday,
    thursday: weekday,
    friday: weekday,
    saturday: { open: '09:00', close: '22:00' },
    sunday: { open: '09:00', close: '20:00' },
  };
}
