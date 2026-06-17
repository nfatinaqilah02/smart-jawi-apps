import { mimeTypeFromUri } from '@/lib/audio/recording';
import { appendUploadFile, postMultipart } from '@/lib/api/multipart';
import { api, unwrapData } from '@/lib/api/client';
import type { Attempt, GameType, PaginationMeta } from '@/lib/api/types';
import { Platform } from 'react-native';

interface AttemptsResponse {
  data: {
    attempts: Attempt[];
  };
  meta: PaginationMeta;
}

interface AttemptResponse {
  message: string;
  data: {
    attempt: Attempt;
  };
}

export async function getAttempts(params: {
  type: GameType;
  letter_id?: number;
  per_page?: number;
  page?: number;
}): Promise<{ attempts: Attempt[]; meta: PaginationMeta }> {
  const response = await api.get<AttemptsResponse>('/attempts', { params });
  return {
    attempts: response.data.data.attempts,
    meta: response.data.meta,
  };
}

function guessAudioName(uri: string): string {
  const ext = uri.split('.').pop()?.toLowerCase();
  if (ext && ['wav', 'mp3', 'ogg', 'webm', 'aac', 'm4a', 'mp4', 'mpeg'].includes(ext)) {
    return `speech.${ext}`;
  }
  return Platform.OS === 'web' ? 'speech.webm' : 'speech.m4a';
}

export async function submitSpeechAttempt(
  letterId: number,
  audioUri: string
): Promise<AttemptResponse> {
  const mimeType = mimeTypeFromUri(
    audioUri,
    Platform.OS === 'web' ? 'audio/webm' : 'audio/mp4'
  );
  const fileName = guessAudioName(audioUri);

  const form = new FormData();
  form.append('letter_id', String(letterId));
  await appendUploadFile(form, 'audio', audioUri, fileName, mimeType);

  return postMultipart<AttemptResponse>('/attempts/speech', form, {
    uri: audioUri,
    fieldName: 'audio',
    mimeType,
    parameters: { letter_id: String(letterId) },
  });
}

export async function submitWritingAttempt(
  letterId: number,
  drawingUri: string
): Promise<AttemptResponse> {
  const form = new FormData();
  form.append('letter_id', String(letterId));
  await appendUploadFile(form, 'drawing', drawingUri, 'drawing.png', 'image/png');

  return postMultipart<AttemptResponse>('/attempts/writing', form, {
    uri: drawingUri,
    fieldName: 'drawing',
    mimeType: 'image/png',
    parameters: { letter_id: String(letterId) },
  });
}

export function extractAttempt(response: AttemptResponse): Attempt {
  return unwrapData(response).attempt;
}
