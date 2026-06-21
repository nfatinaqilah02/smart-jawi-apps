import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { File as ExpoFile } from 'expo-file-system';

import { fileNameForMime } from '@/lib/audio/recording';
import { API_BASE_URL } from '@/constants/api';
import { getStoredToken } from '@/lib/storage';

function normalizeUri(uri: string): string {
  if (
    uri.startsWith('file://') ||
    uri.startsWith('content://') ||
    uri.startsWith('data:')
  ) {
    return uri;
  }

  if (uri.startsWith('/')) {
    return `file://${uri}`;
  }

  return uri;
}

async function appendWebFile(
  form: FormData,
  field: string,
  uri: string,
  fallbackName: string,
  fallbackMime: string
): Promise<void> {
  let blob: Blob;

  if (uri.startsWith('data:')) {
    const response = await fetch(uri);
    blob = await response.blob();
  } else {
    const response = await fetch(uri);
    blob = await response.blob();
  }

  if (blob.size === 0) {
    throw new Error('Fail kosong. Sila cuba semula.');
  }

  const mimeType = blob.type || fallbackMime;
  const name = mimeType.startsWith('image/')
    ? fallbackName
    : fileNameForMime(mimeType, fallbackName);
  form.append(field, new File([blob], name, { type: mimeType }));
}

export async function appendUploadFile(
  form: FormData,
  field: string,
  uri: string,
  fallbackName: string,
  fallbackMime: string
): Promise<void> {
  if (Platform.OS === 'web') {
    await appendWebFile(form, field, uri, fallbackName, fallbackMime);
    return;
  }

  const normalizedUri = normalizeUri(uri);
  const info = await FileSystem.getInfoAsync(normalizedUri);
  if (!info.exists) {
    throw new Error('Fail lukisan tidak dijumpai. Sila cuba lukis semula.');
  }

  const uploadFile = new ExpoFile(normalizedUri);
  form.append(field, uploadFile as unknown as Blob);
}

async function uploadNativeMultipart<T>(
  path: string,
  uri: string,
  fieldName: string,
  mimeType: string,
  parameters: Record<string, string>
): Promise<T> {
  const token = await getStoredToken();
  const normalizedUri = normalizeUri(uri);

  const info = await FileSystem.getInfoAsync(normalizedUri);
  if (!info.exists) {
    throw new Error('Fail lukisan tidak dijumpai. Sila cuba lukis semula.');
  }

  const result = await FileSystem.uploadAsync(`${API_BASE_URL}${path}`, normalizedUri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName,
    mimeType,
    parameters,
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const payload = JSON.parse(result.body) as T & {
    message?: string;
    errors?: Record<string, string[]>;
  };

  if (result.status >= 400) {
    throwIfFailed(payload);
  }

  return payload as T;
}

export async function postMultipart<T>(
  path: string,
  form: FormData,
  nativeUpload?: {
    uri: string;
    fieldName: string;
    mimeType: string;
    parameters: Record<string, string>;
  }
): Promise<T> {
  if (Platform.OS !== 'web' && nativeUpload) {
    return uploadNativeMultipart(
      path,
      nativeUpload.uri,
      nativeUpload.fieldName,
      nativeUpload.mimeType,
      nativeUpload.parameters
    );
  }

  const token = await getStoredToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: form,
  });

  const payload = (await response.json()) as T & {
    message?: string;
    errors?: Record<string, string[]>;
  };

  if (!response.ok) {
    throwIfFailed(payload);
  }

  return payload;
}

function throwIfFailed(payload: { message?: string; errors?: Record<string, string[]> }): void {
  const details = payload.errors ? Object.values(payload.errors).flat().join(' ') : '';
  const message = [payload.message, details].filter(Boolean).join(' ');
  if (message) {
    throw new Error(message);
  }
}
