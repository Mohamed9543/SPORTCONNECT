import { api } from './api';
import type {
  ApiListResponse,
  ApiResponse,
  Club,
  Facility,
  Slot,
  Activity,
  Reservation,
  Favorite,
  NotificationItem,
  Review,
  User,
} from '../types';

export interface GeoQuery {
  lat?: number;
  lng?: number;
  distance?: number;
  sport?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface SportEntry {
  _id: string;
  name: string;
  icon: string;
  color: string;
}

export const sportsService = {
  list: async () => (await api.get<ApiListResponse<SportEntry>>('/sports')).data,
};

export const clubsService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<Club>>('/clubs', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<Club>>(`/clubs/${id}`)).data.data,
};

export const facilitiesService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<Facility>>('/facilities', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<Facility>>(`/facilities/${id}`)).data.data,
  slots: async (id: string, date: string) =>
    (await api.get<ApiListResponse<Slot>>(`/facilities/${id}/slots`, { params: { date } })).data.data,
};

export const activitiesService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<Activity>>('/activities', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<Activity>>(`/activities/${id}`)).data.data,
  join: async (id: string) => (await api.post<ApiResponse<Activity>>(`/activities/${id}/join`)).data.data,
  leave: async (id: string) => (await api.delete<ApiResponse<Activity>>(`/activities/${id}/leave`)).data.data,
};

export const reservationsService = {
  list: async () => (await api.get<ApiListResponse<Reservation>>('/reservations')).data.data,
  create: async (facilityId: string, slotId: string) =>
    (await api.post<ApiResponse<Reservation>>('/reservations', { facilityId, slotId })).data.data,
  cancel: async (id: string) => (await api.patch<ApiResponse<Reservation>>(`/reservations/${id}/cancel`)).data.data,
};

export const favoritesService = {
  list: async () => (await api.get<ApiListResponse<Favorite>>('/favorites')).data.data,
  add: async (targetType: Favorite['targetType'], targetId: string) =>
    (await api.post<ApiResponse<Favorite>>('/favorites', { targetType, targetId })).data.data,
  remove: async (id: string) => api.delete(`/favorites/${id}`),
};

export const notificationsService = {
  list: async () => (await api.get<ApiListResponse<NotificationItem>>('/notifications')).data.data,
  markRead: async (id: string) => api.patch(`/notifications/${id}/read`),
};

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  sport: string;
  image: string;
  address: string;
  date: string;
  startTime: string;
  participants: string[];
  maxParticipants?: number;
}

export const eventsService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<EventItem>>('/events', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<EventItem>>(`/events/${id}`)).data.data,
};

export interface GroupItem {
  _id: string;
  name: string;
  description: string;
  sport: string;
  image: string;
  city: string;
  memberCount: number;
}

export const groupsService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<GroupItem>>('/groups', { params })).data,
  get: async (id: string) =>
    (await api.get<ApiResponse<{ group: GroupItem; members: unknown[] }>>(`/groups/${id}`)).data.data,
  join: async (id: string) => (await api.post<ApiResponse<GroupItem>>(`/groups/${id}/join`)).data.data,
  leave: async (id: string) => (await api.post<ApiResponse<GroupItem>>(`/groups/${id}/leave`)).data.data,
};

export interface Conversation {
  _id: string;
  participants: Array<{ _id: string; firstName: string; lastName: string; avatar?: string }>;
  lastMessage?: string;
}

export interface Message {
  _id: string;
  conversation: string;
  sender: string;
  text: string;
  createdAt: string;
}

export const messagesService = {
  listConversations: async () => (await api.get<ApiListResponse<Conversation>>('/messages/conversations')).data.data,
  listMessages: async (conversationId: string) =>
    (await api.get<ApiListResponse<Message>>(`/messages/conversations/${conversationId}/messages`)).data.data,
  sendMessage: async (conversationId: string, text: string) =>
    (await api.post<ApiResponse<Message>>(`/messages/conversations/${conversationId}/messages`, { text })).data.data,
};

export const recommendationsService = {
  list: async (params: { lat?: number; lng?: number }) =>
    (await api.get<ApiResponse<Array<{ activity: Activity; matchPercent: number }>>>('/recommendations', { params }))
      .data.data,
};

// ---------------------------------------------------------------------------
// Admin — mirrors web/src/services/resourceService.ts's adminService so the
// mobile admin dashboard talks to the exact same endpoints.
// ---------------------------------------------------------------------------

export interface AdminStats {
  totals: {
    users: number;
    clubs: number;
    facilities: number;
    activities: number;
    reservations: number;
    events: number;
    revenue: number;
  };
  charts: {
    usersGrowth: Array<{ _id: string; count: number }>;
    bookingsPerDay: Array<{ _id: string; count: number }>;
    popularSports: Array<{ _id: string; count: number }>;
    activeCities: Array<{ _id: string; count: number }>;
  };
}

export interface AdminAnalytics {
  dau: number;
  mau: number;
  newUsersThisWeek: number;
  totalUsers: number;
  totalReservations: number;
  totalActivities: number;
  activeThisWeek: number;
  retentionRate: number;
  cancellationRate: number;
}

export interface FeatureFlagItem {
  key: string;
  enabled: boolean;
  description?: string;
}

export interface ReportItem {
  _id: string;
  // Populated from a User ref that can be hard-deleted (see adminService.deleteUser),
  // so a reporter who has since been deleted comes back as null.
  reporter: { firstName: string; lastName: string; email: string } | null;
  targetType: string;
  targetId: string;
  reason: string;
  description?: string;
  status: 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'REJECTED';
  createdAt: string;
}

export interface AuditLogItem {
  _id: string;
  // Populated from a User ref that can be hard-deleted (see adminService.deleteUser),
  // so an actor who has since been deleted comes back as null.
  actor: { firstName: string; lastName: string; email: string } | null;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export const adminService = {
  stats: async () => (await api.get<ApiResponse<AdminStats>>('/admin/stats')).data.data,
  analytics: async () => (await api.get<ApiResponse<AdminAnalytics>>('/admin/analytics')).data.data,

  users: async (params: { search?: string; page?: number }) =>
    (await api.get<ApiListResponse<User>>('/admin/users', { params })).data,
  setUserSuspension: async (id: string, suspended: boolean) =>
    (await api.patch(`/admin/users/${id}/suspension`, { suspended })).data,
  deleteUser: async (id: string) => api.delete(`/admin/users/${id}`),

  clubs: async (params: { page?: number }) => (await api.get<ApiListResponse<Club>>('/clubs', { params })).data,
  moderateClub: async (id: string, status: string) => api.patch(`/admin/clubs/${id}/status`, { status }),
  setClubVerified: async (id: string, verified: boolean) =>
    (await api.patch<ApiResponse<Club>>(`/admin/clubs/${id}/verified`, { verified })).data.data,

  facilities: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<Facility>>('/facilities', { params })).data,
  moderateFacility: async (id: string, status: string) => api.patch(`/admin/facilities/${id}/status`, { status }),
  setFacilityVerified: async (id: string, verified: boolean) =>
    (await api.patch<ApiResponse<Facility>>(`/admin/facilities/${id}/verified`, { verified })).data.data,

  activities: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<Activity>>('/admin/activities', { params })).data,
  deleteActivity: async (id: string) => api.delete(`/admin/activities/${id}`),

  events: async (params: { page?: number }) => (await api.get<ApiListResponse<EventItem>>('/admin/events', { params })).data,
  deleteEvent: async (id: string) => api.delete(`/admin/events/${id}`),

  groups: async (params: { page?: number }) => (await api.get<ApiListResponse<GroupItem>>('/admin/groups', { params })).data,
  deleteGroup: async (id: string) => api.delete(`/admin/groups/${id}`),

  reviews: async (params: { page?: number }) => (await api.get<ApiListResponse<Review>>('/admin/reviews', { params })).data,
  deleteReview: async (id: string) => api.delete(`/admin/reviews/${id}`),

  reservations: async (params: { status?: string; page?: number }) =>
    (await api.get<ApiListResponse<Reservation>>('/admin/reservations', { params })).data,

  reports: async (params: { status?: string; page?: number }) =>
    (await api.get<ApiListResponse<ReportItem>>('/admin/reports', { params })).data,
  updateReportStatus: async (id: string, status: string) => api.patch(`/admin/reports/${id}`, { status }),

  auditLogs: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<AuditLogItem>>('/admin/audit-logs', { params })).data,

  featureFlags: async () => (await api.get<ApiListResponse<FeatureFlagItem>>('/admin/feature-flags')).data.data,
  setFeatureFlag: async (key: string, enabled: boolean) =>
    (await api.patch<ApiResponse<FeatureFlagItem>>(`/admin/feature-flags/${key}`, { enabled })).data.data,
};
