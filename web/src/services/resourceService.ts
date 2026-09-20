import { api } from './api';
import type {
  ApiListResponse,
  ApiResponse,
  Club,
  Facility,
  Slot,
  Activity,
  SportEntry,
  Reservation,
  EventItem,
  GroupItem,
  Favorite,
  Review,
  NotificationItem,
} from '../types';

export interface GeoQuery {
  lat?: number;
  lng?: number;
  distance?: number;
  sport?: string;
  search?: string;
  page?: number;
  limit?: number;
  verified?: boolean;
  minRating?: number;
  maxPrice?: number;
  sort?: 'rating' | 'distance' | 'newest' | 'price';
}

export const sportsService = {
  list: async () => (await api.get<ApiListResponse<SportEntry>>('/sports')).data,
};

export const clubsService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<Club>>('/clubs', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<Club>>(`/clubs/${id}`)).data.data,
};

export const facilitiesService = {
  list: async (params: GeoQuery & { type?: string }) =>
    (await api.get<ApiListResponse<Facility>>('/facilities', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<Facility>>(`/facilities/${id}`)).data.data,
  slots: async (id: string, date: string) =>
    (await api.get<ApiListResponse<Slot>>(`/facilities/${id}/slots`, { params: { date } })).data.data,
};

export const activitiesService = {
  list: async (params: GeoQuery & { skillLevel?: string; date?: string }) =>
    (await api.get<ApiListResponse<Activity>>('/activities', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<Activity>>(`/activities/${id}`)).data.data,
  create: async (payload: Partial<Activity>) =>
    (await api.post<ApiResponse<Activity>>('/activities', payload)).data.data,
  join: async (id: string) => (await api.post<ApiResponse<Activity>>(`/activities/${id}/join`)).data.data,
  leave: async (id: string) => (await api.delete<ApiResponse<Activity>>(`/activities/${id}/leave`)).data.data,
  mine: async () => (await api.get<ApiResponse<Activity[]>>('/activities/mine')).data.data,
};

export const eventsService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<EventItem>>('/events', { params })).data,
  get: async (id: string) => (await api.get<ApiResponse<EventItem>>(`/events/${id}`)).data.data,
};

export const groupsService = {
  list: async (params: GeoQuery) => (await api.get<ApiListResponse<GroupItem>>('/groups', { params })).data,
  get: async (id: string) =>
    (await api.get<ApiResponse<{ group: GroupItem; members: unknown[] }>>(`/groups/${id}`)).data.data,
  join: async (id: string) => (await api.post<ApiResponse<GroupItem>>(`/groups/${id}/join`)).data.data,
  leave: async (id: string) => (await api.post<ApiResponse<GroupItem>>(`/groups/${id}/leave`)).data.data,
  mine: async () => (await api.get<ApiResponse<GroupItem[]>>('/groups/mine')).data.data,
};

export const reservationsService = {
  list: async () => (await api.get<ApiListResponse<Reservation>>('/reservations')).data.data,
  create: async (facilityId: string, slotId: string) =>
    (await api.post<ApiResponse<Reservation>>('/reservations', { facilityId, slotId })).data.data,
  cancel: async (id: string) => (await api.patch<ApiResponse<Reservation>>(`/reservations/${id}/cancel`)).data.data,
};

export const favoritesService = {
  list: async (listId?: string) =>
    (await api.get<ApiListResponse<Favorite>>('/favorites', { params: { listId } })).data.data,
  add: async (targetType: Favorite['targetType'], targetId: string, listId?: string) =>
    (await api.post<ApiResponse<Favorite>>('/favorites', { targetType, targetId, listId })).data.data,
  remove: async (id: string) => api.delete(`/favorites/${id}`),
  moveToList: async (id: string, listId: string | null) =>
    (await api.patch<ApiResponse<Favorite>>(`/favorites/${id}/list`, { listId })).data.data,
};

export interface FavoriteList {
  _id: string;
  name: string;
}

export const favoriteListsService = {
  list: async () => (await api.get<ApiListResponse<FavoriteList>>('/favorite-lists')).data.data,
  create: async (name: string) => (await api.post<ApiResponse<FavoriteList>>('/favorite-lists', { name })).data.data,
  rename: async (id: string, name: string) =>
    (await api.put<ApiResponse<FavoriteList>>(`/favorite-lists/${id}`, { name })).data.data,
  remove: async (id: string) => api.delete(`/favorite-lists/${id}`),
};

export const reviewsService = {
  listForTarget: async (targetId: string) =>
    (await api.get<ApiListResponse<Review>>(`/reviews/${targetId}`)).data.data,
  create: async (payload: { targetType: string; targetId: string; rating: number; comment?: string; reservation?: string }) =>
    (await api.post<ApiResponse<Review>>('/reviews', payload)).data.data,
};

export const notificationsService = {
  list: async () => (await api.get<ApiListResponse<NotificationItem>>('/notifications')).data.data,
  markRead: async (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: async () => api.patch('/notifications/read-all'),
};

export const recommendationsService = {
  list: async (params: { lat?: number; lng?: number }) =>
    (await api.get<ApiResponse<Array<{ activity: Activity; matchPercent: number }>>>('/recommendations', { params }))
      .data.data,
};

export interface Conversation {
  _id: string;
  participants: Array<{ _id: string; firstName: string; lastName: string; avatar?: string }>;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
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
  startConversation: async (participantId: string) =>
    (await api.post<ApiResponse<Conversation>>('/messages/conversations', { participantId })).data.data,
  listMessages: async (conversationId: string) =>
    (await api.get<ApiListResponse<Message>>(`/messages/conversations/${conversationId}/messages`)).data.data,
  markRead: async (conversationId: string) => api.patch(`/messages/conversations/${conversationId}/read`),
  unreadCount: async () =>
    (await api.get<ApiResponse<{ count: number }>>('/messages/unread-count')).data.data?.count ?? 0,
  sendMessage: async (conversationId: string, text: string) =>
    (await api.post<ApiResponse<Message>>(`/messages/conversations/${conversationId}/messages`, { text })).data.data,
};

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

export const adminService = {
  stats: async (range?: string) =>
    (await api.get<ApiResponse<AdminStats>>('/admin/stats', { params: range ? { range } : undefined })).data.data,
  users: async (params: { search?: string; role?: string; page?: number }) =>
    (await api.get<ApiListResponse<import('../types').User>>('/admin/users', { params })).data,
  setSuspension: async (id: string, suspended: boolean, reason?: string) =>
    (await api.patch(`/admin/users/${id}/suspension`, { suspended, reason })).data,
  deleteUser: async (id: string) => api.delete(`/admin/users/${id}`),
  clubs: async (params: { search?: string; status?: string; page?: number }) =>
    (await api.get<ApiListResponse<Club>>('/admin/clubs', { params })).data,
  moderateClub: async (id: string, status: string) => api.patch(`/admin/clubs/${id}/status`, { status }),
  facilities: async (params: { search?: string; status?: string; page?: number }) =>
    (await api.get<ApiListResponse<Facility>>('/admin/facilities', { params })).data,
  moderateFacility: async (id: string, status: string) => api.patch(`/admin/facilities/${id}/status`, { status }),
  activities: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<Activity>>('/admin/activities', { params })).data,
  deleteActivity: async (id: string) => api.delete(`/admin/activities/${id}`),
  reports: async (params: { status?: string; page?: number }) =>
    (await api.get<ApiListResponse<ReportItem>>('/admin/reports', { params })).data,
  updateReportStatus: async (id: string, status: string) => api.patch(`/admin/reports/${id}`, { status }),
  reviews: async (params: { page?: number }) => (await api.get<ApiListResponse<Review>>('/admin/reviews', { params })).data,
  deleteReview: async (id: string) => api.delete(`/admin/reviews/${id}`),
  reservations: async (params: { status?: string; search?: string; page?: number }) =>
    (await api.get<ApiListResponse<Reservation>>('/admin/reservations', { params })).data,
  auditLogs: async (params: { page?: number; action?: string; actor?: string; from?: string; to?: string }) =>
    (await api.get<ApiListResponse<AuditLogItem>>('/admin/audit-logs', { params })).data,
  analytics: async () => (await api.get<ApiResponse<AdminAnalytics>>('/admin/analytics')).data.data,
  setClubVerified: async (id: string, verified: boolean) =>
    (await api.patch<ApiResponse<Club>>(`/admin/clubs/${id}/verified`, { verified })).data.data,
  setFacilityVerified: async (id: string, verified: boolean) =>
    (await api.patch<ApiResponse<Facility>>(`/admin/facilities/${id}/verified`, { verified })).data.data,
  events: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<EventItem>>('/admin/events', { params })).data,
  deleteEvent: async (id: string) => api.delete(`/admin/events/${id}`),
  groups: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<GroupItem>>('/admin/groups', { params })).data,
  deleteGroup: async (id: string) => api.delete(`/admin/groups/${id}`),
  featureFlags: async () => (await api.get<ApiListResponse<FeatureFlagItem>>('/admin/feature-flags')).data.data,
  setFeatureFlag: async (key: string, enabled: boolean) =>
    (await api.patch<ApiResponse<FeatureFlagItem>>(`/admin/feature-flags/${key}`, { enabled })).data.data,
};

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

export const featureFlagsService = {
  public: async () => (await api.get<ApiResponse<Record<string, boolean>>>('/feature-flags')).data.data,
};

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

export interface FriendUser {
  _id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
}

export interface FriendRequestItem {
  _id: string;
  from: FriendUser;
  to: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
}

export interface FriendSuggestion {
  _id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  city?: string;
  favoriteSports: string[];
  skillLevel: string;
}

export const friendsService = {
  list: async () => (await api.get<ApiListResponse<FriendUser>>('/friends')).data.data,
  incoming: async () => (await api.get<ApiListResponse<FriendRequestItem>>('/friends/requests')).data.data,
  send: async (userId: string) => (await api.post<ApiResponse<FriendRequestItem>>('/friends/requests', { userId })).data.data,
  respond: async (id: string, accept: boolean) =>
    (await api.patch<ApiResponse<FriendRequestItem>>(`/friends/requests/${id}`, { accept })).data.data,
  remove: async (id: string) => api.delete(`/friends/${id}`),
  suggestions: async () => (await api.get<ApiListResponse<FriendSuggestion>>('/friends/suggestions')).data.data,
};

export interface BadgeItem {
  key: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  awardedAt?: string;
}

export interface LeaderboardEntry {
  _id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  points: number;
}

export const gamificationService = {
  myBadges: async () => (await api.get<ApiListResponse<BadgeItem>>('/gamification/badges')).data.data,
  leaderboard: async (params?: { city?: string; sport?: string }) =>
    (await api.get<ApiListResponse<LeaderboardEntry>>('/gamification/leaderboard', { params })).data.data,
};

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

export const reportsService = {
  create: async (payload: { targetType: string; targetId: string; reason: string; description?: string }) =>
    (await api.post<ApiResponse<ReportItem>>('/reports', payload)).data.data,
};

export interface ClubOwnerDashboard {
  totals: {
    clubs: number;
    facilities: number;
    reservations: number;
    revenue: number;
    averageRating: number;
  };
  facilities: Array<{ _id: string; name: string; capacity: number; rating: number; reviewCount: number }>;
  popularFacilities: Array<{ _id: string; bookings: number }>;
  series?: {
    revenueByMonth?: Array<{ month: string; revenue: number }>;
    bookingsByDay?: Array<{ date: string; count: number }>;
  };
  recentReservations?: Array<{
    _id: string;
    bookingCode?: string;
    status: string;
    date: string;
    totalPrice: number;
    user: { firstName: string; lastName: string } | null;
    facility: { name: string } | null;
  }>;
  recentReviews?: Array<{
    _id: string;
    rating: number;
    comment?: string;
    createdAt: string;
    user: { firstName: string; lastName: string } | null;
  }>;
}

export const clubOwnerService = {
  dashboard: async () => (await api.get<ApiResponse<ClubOwnerDashboard>>('/club-owner/dashboard')).data.data,
  myClubs: async () => (await api.get<ApiListResponse<Club>>('/club-owner/clubs')).data.data,
  myFacilities: async () => (await api.get<ApiListResponse<Facility>>('/club-owner/facilities')).data.data,
  myReservations: async () => (await api.get<ApiListResponse<Reservation>>('/club-owner/reservations')).data.data,
};

export interface PaymentItem {
  _id: string;
  amount: number;
  currency: string;
  status: string;
  transactionId: string;
  createdAt: string;
}

export const paymentsService = {
  list: async () => (await api.get<ApiListResponse<PaymentItem>>('/payments')).data.data,
};

export interface CalendarItem {
  id: string;
  type: 'reservation' | 'activity' | 'event';
  title: string;
  date: string;
  startTime: string;
  endTime: string;
}

export const calendarService = {
  list: async () => (await api.get<ApiResponse<CalendarItem[]>>('/calendar')).data.data,
  downloadIcs: async (type: string, id: string) => {
    const res = await api.get(`/calendar/${type}/${id}.ics`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sportconnect-${type}-${id}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};

export const uploadService = {
  uploadImage: async (file: File, type: 'avatar' | 'cover' | 'photo') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    const res = await api.post<ApiResponse<{ url: string }>>('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data.url;
  },
};

export const googleAuthService = {
  status: async () => (await api.get<ApiResponse<{ configured: boolean }>>('/auth/google/status')).data.data,
};

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  city?: string;
  bio?: string;
  avatar?: string;
  favoriteSports?: string[];
  skillLevel?: string;
}

export const usersService = {
  updateProfile: async (payload: UpdateProfilePayload) =>
    (await api.patch<ApiResponse<import('../types').User>>('/users/me', payload)).data.data,
};
