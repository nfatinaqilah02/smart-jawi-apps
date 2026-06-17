import { Platform } from 'react-native';
import { RecordingPresets, type RecordingOptions } from 'expo-audio';

export const SPEECH_RECORDING_OPTIONS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  extension: Platform.OS === 'web' ? '.webm' : '.m4a',
  isMeteringEnabled: true,
  web: {
    mimeType: 'audio/webm;codecs=opus',
    bitsPerSecond: 128000,
  },
};

const MIME_TO_EXTENSION: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/webm;codecs=opus': 'webm',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/wave': 'wav',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/x-m4a': 'm4a',
};

export function fileNameForMime(mimeType: string, fallbackName: string): string {
  const extension = MIME_TO_EXTENSION[mimeType.toLowerCase()];
  if (extension) {
    return `speech.${extension}`;
  }
  return fallbackName;
}

export function mimeTypeFromUri(uri: string, fallback = 'audio/m4a'): string {
  const ext = uri.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'webm':
      return 'audio/webm';
    case 'wav':
      return 'audio/wav';
    case 'mp3':
      return 'audio/mpeg';
    case 'ogg':
      return 'audio/ogg';
    case 'aac':
      return 'audio/aac';
    case 'm4a':
    case 'mp4':
      return 'audio/mp4';
    default:
      return fallback;
  }
}

interface RecordingSource {
  uri: string | null;
  getStatus: () => { url: string | null; durationMillis: number };
}

export async function resolveRecordingUri(recorder: RecordingSource): Promise<{
  uri: string;
  durationMillis: number;
}> {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const status = recorder.getStatus();
    const uri = recorder.uri ?? status.url;

    if (uri && status.durationMillis > 0) {
      return { uri, durationMillis: status.durationMillis };
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error('Rakaman tidak dijumpai. Sila cuba rakam semula.');
}
