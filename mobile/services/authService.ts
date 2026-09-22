import { api } from './api';
import type { ApiResponse, User } from '../types';

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  city?: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export async function register(payload: RegisterPayload) {
  const res = await api.post<ApiResponse<{ user: User } & AuthTokens>>('/auth/register', payload);
  return res.data.data;
}

export async function login(email: string, password: string) {
  const res = await api.post<ApiResponse<{ user: User } & AuthTokens>>('/auth/login', { email, password });
  return res.data.data;
}

export async function fetchMe() {
  const res = await api.get<ApiResponse<{ user: User }>>('/auth/me');
  return res.data.data.user;
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function googleAuthStatus() {
  const res = await api.get<ApiResponse<{ configured: boolean }>>('/auth/google/status');
  return res.data.data;
}

export async function googleLogin(idToken: string) {
  const res = await api.post<ApiResponse<{ user: User } & AuthTokens>>('/auth/google', { idToken });
  return res.data.data;
}
