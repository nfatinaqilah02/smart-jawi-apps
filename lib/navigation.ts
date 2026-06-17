import type { Href } from 'expo-router';

export const AppRoutes = {
  speechGame: '/game/speech' as Href,
  writingGame: '/game/writing' as Href,
  speechLetter: (id: number) => `/game/speech/${id}` as Href,
  writingLetter: (id: number) => `/game/writing/${id}` as Href,
  login: '/auth/login' as Href,
  register: '/auth/register' as Href,
  tabs: '/(tabs)' as Href,
} as const;
