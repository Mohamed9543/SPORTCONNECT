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
  stats: async () => (await api.get<ApiResponse<AdminStats>>('/admin/stats')).data.data,
  users: async (params: { search?: string; page?: number }) =>
    (await api.get<ApiListResponse<import('../types').User>>('/admin/users', { params })).data,
  setSuspension: async (id: string, suspended: boolean) =>
    (await api.patch(`/admin/users/${id}/suspension`, { suspended })).data,
  deleteUser: async (id: string) => api.delete(`/admin/users/${id}`),
  moderateClub: async (id: string, status: string) => api.patch(`/admin/clubs/${id}/status`, { status }),
  moderateFacility: async (id: string, status: string) => api.patch(`/admin/facilities/${id}/status`, { status }),
  activities: async (params: { page?: number }) =>
    (await api.get<ApiListResponse<Activity>>('/admin/activities', { params })).data,
  deleteActivity: async (id: string) => api.delete(`/admin/activities/${id}`),
};
