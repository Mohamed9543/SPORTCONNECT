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

export interface LoginPayload {
  email: string;
  password: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export async function register(payload: RegisterPayload) {
  const res = await api.post<ApiResponse<{ user: User } & AuthTokens>>('/auth/register', payload);
  return res.data.data;
}

export async function login(payload: LoginPayload) {
  const res = await api.post<ApiResponse<{ user: User } & AuthTokens>>('/auth/login', payload);
  return res.data.data;
}

export async function fetchMe() {
  const res = await api.get<ApiResponse<{ user: User }>>('/auth/me');
  return res.data.data.user;
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function forgotPassword(email: string) {
  await api.post('/auth/forgot-password', { email });
}

export async function resetPassword(token: string, password: string) {
  await api.post(`/auth/reset-password/${token}`, { password });
}

export async function resendVerification(email: string) {
  await api.post('/auth/resend-verification', { email });
}
