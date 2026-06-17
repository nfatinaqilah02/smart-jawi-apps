import * as Crypto from 'expo-crypto';

import { getStoredDeviceId, saveDeviceId } from '@/lib/storage';

export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await getStoredDeviceId();
  if (existing) {
    return existing;
  }

  const deviceId = Crypto.randomUUID();
  await saveDeviceId(deviceId);
  return deviceId;
}
