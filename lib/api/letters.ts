import { API_BASE_URL } from '@/constants/api';
import { api, unwrapData } from '@/lib/api/client';
import type { Attempt, GameType, Letter, WritingTemplateSource } from '@/lib/api/types';
import { getStoredToken } from '@/lib/storage';

interface LettersResponse {
  data: {
    letters: Letter[];
  };
}

interface LetterDetailResponse {
  data: {
    letter: Letter;
    recent_attempts: Attempt[];
  };
}

export async function getLetters(gameType?: GameType): Promise<Letter[]> {
  const response = await api.get<LettersResponse>('/letters', {
    params: gameType ? { game_type: gameType } : undefined,
  });
  return unwrapData(response.data).letters;
}

export async function getLetter(
  id: number,
  gameType?: GameType
): Promise<{ letter: Letter; recent_attempts: Attempt[] }> {
  const response = await api.get<LetterDetailResponse>(`/letters/${id}`, {
    params: gameType ? { game_type: gameType } : undefined,
  });
  return unwrapData(response.data);
}

export async function resolveWritingTemplateSource(
  letterId: number,
  letter?: Letter | null
): Promise<WritingTemplateSource> {
  if (letter?.writing_template_url) {
    return { uri: letter.writing_template_url };
  }

  const token = await getStoredToken();
  return {
    uri: `${API_BASE_URL}/letters/${letterId}/writing-template`,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
}

export function getWritingTemplateEndpoint(letterId: number): string {
  return `${API_BASE_URL}/letters/${letterId}/writing-template`;
}

export async function getLetterByNfc(card: string): Promise<{ letter: Letter; recent_attempts: Attempt[] }> {
  const response = await api.get<LettersResponse>(`/letters/${id}`, {
    params: gameType ? { game_type: gameType } : undefined,
  });
  return unwrapData(response.data);
}
