import axios from 'axios';

import { API_BASE_URL } from '@/constants/api';
import { getStoredToken } from '@/lib/storage';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function unwrapData<T>(payload: { data: T }): T {
  return payload.data;
}
