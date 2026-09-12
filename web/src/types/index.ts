export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  city?: string;
  bio?: string;
  favoriteSports: string[];
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
  role: 'USER' | 'ORGANIZER' | 'MODERATOR' | 'ADMIN';
  isSuspended: boolean;
  suspensionReason?: string;
  points?: number;
  createdAt: string;
}

export interface Club {
  _id: string;
  name: string;
  description: string;
  sports: string[];
  logo: string;
  coverImage: string;
  photos: string[];
  location: GeoPoint;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  rating: number;
  reviewCount: number;
  openingHours: Record<string, { open: string; close: string } | null>;
  amenities: string[];
  priceRange: 'FREE' | '$' | '$$' | '$$$';
  status: string;
  verified: boolean;
}

export interface Facility {
  _id: string;
  name: string;
  type: string;
  sport: string;
  description: string;
  photos: string[];
  location: GeoPoint;
  address: string;
  capacity: number;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  openingHours: Record<string, { open: string; close: string } | null>;
  club?: string;
  status: string;
  verified: boolean;
}

export interface Slot {
  _id: string;
  facility: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'AVAILABLE' | 'BOOKED' | 'UNAVAILABLE';
}

export interface Activity {
  _id: string;
  title: string;
  description: string;
  sport: string;
  image: string;
  organizer: { _id: string; firstName: string; lastName: string; avatar?: string } | string;
  facility?: string;
  location: GeoPoint;
  address: string;
  date: string;
  startTime: string;
  endTime: string;
  maxParticipants: number;
  participants: string[];
  price: number;
  skillLevel: string;
  status: 'OPEN' | 'FULL' | 'CANCELLED' | 'COMPLETED';
}

export interface SportEntry {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  clubCount: number;
  activityCount: number;
}

export interface Reservation {
  _id: string;
  user: string;
  facility: Facility | string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  paymentStatus: string;
  bookingCode: string;
}

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  sport: string;
  image: string;
  organizer: string;
  location: GeoPoint;
  address: string;
  date: string;
  startTime: string;
  participants: string[];
  maxParticipants?: number;
}

export interface GroupItem {
  _id: string;
  name: string;
  description: string;
  sport: string;
  image: string;
  city: string;
  owner: string;
  memberCount: number;
}

export interface Favorite {
  _id: string;
  targetType: 'Club' | 'Facility' | 'Activity' | 'Event';
  targetId: string;
  list?: string;
}

export interface Review {
  _id: string;
  // Populated from a User ref that can be hard-deleted (see admin user
  // deletion), so a reviewer who has since been deleted comes back as null.
  user: { _id: string; firstName: string; lastName: string; avatar?: string } | null;
  targetType: string;
  targetId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  meta?: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
