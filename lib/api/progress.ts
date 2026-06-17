import { api, unwrapData } from '@/lib/api/client';
import type { GameType, Progress } from '@/lib/api/types';

interface ProgressResponse {
  data: Progress;
}

export async function getProgress(type: GameType): Promise<Progress> {
  const response = await api.get<ProgressResponse>('/progress', {
    params: { type },
  });
  return unwrapData(response.data);
}
