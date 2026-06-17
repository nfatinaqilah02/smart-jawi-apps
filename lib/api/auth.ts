import { api, unwrapData } from '@/lib/api/client';
import type { AuthPayload, User } from '@/lib/api/types';
import { clearToken, saveToken } from '@/lib/storage';

interface AuthResponse {
  message?: string;
  data: AuthPayload;
}

interface MeResponse {
  data: {
    user: User;
  };
}

export async function register(params: {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<AuthPayload> {
  const response = await api.post<AuthResponse>('/auth/register', params);
  const payload = unwrapData(response.data);
  await saveToken(payload.token);
  return payload;
}

export async function login(params: {
  email: string;
  password: string;
}): Promise<AuthPayload> {
  const response = await api.post<AuthResponse>('/auth/login', params);
  const payload = unwrapData(response.data);
  await saveToken(payload.token);
  return payload;
}

export async function guestAuth(params: {
  device_id: string;
  name?: string;
}): Promise<AuthPayload> {
  const response = await api.post<AuthResponse>('/auth/guest', params);
  const payload = unwrapData(response.data);
  await saveToken(payload.token);
  return payload;
}

export async function getMe(): Promise<User> {
  const response = await api.get<MeResponse>('/auth/me');
  return unwrapData(response.data).user;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
  await clearToken();
}

export async function convertGuest(params: {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<AuthPayload> {
  const response = await api.post<AuthResponse>('/auth/convert', params);
  const payload = unwrapData(response.data);
  await saveToken(payload.token);
  return payload;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await api.get('/health');
    return response.data?.status === 'ok';
  } catch {
    return false;
  }
}
