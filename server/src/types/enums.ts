export const SPORTS = [
  'Football',
  'Basketball',
  'Tennis',
  'Padel',
  'Running',
  'Swimming',
  'Cycling',
  'Volleyball',
  'Gym',
  'Yoga',
  'Martial Arts',
  'Other',
] as const;
export type SportName = (typeof SPORTS)[number];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const USER_ROLES = ['USER', 'ORGANIZER', 'MODERATOR', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const APPROVAL_STATUS = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUS)[number];

export const RESERVATION_STATUS = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'] as const;
export type ReservationStatus = (typeof RESERVATION_STATUS)[number];

export const PAYMENT_STATUS = ['UNPAID', 'DEMO_PAID', 'REFUNDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUS)[number];

export const ACTIVITY_STATUS = ['OPEN', 'FULL', 'CANCELLED', 'COMPLETED'] as const;
export type ActivityStatus = (typeof ACTIVITY_STATUS)[number];

export const PRICE_RANGE = ['FREE', '$', '$$', '$$$'] as const;
export type PriceRange = (typeof PRICE_RANGE)[number];

export const FACILITY_TYPES = [
  'Football Field',
  'Basketball Court',
  'Tennis Court',
  'Padel Court',
  'Swimming Pool',
  'Gym',
  'Running Track',
  'Volleyball Court',
] as const;
export type FacilityType = (typeof FACILITY_TYPES)[number];

export const TARGET_TYPES = ['Club', 'Facility', 'Activity', 'Event'] as const;
export type TargetType = (typeof TARGET_TYPES)[number];
