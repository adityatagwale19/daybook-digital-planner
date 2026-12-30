import { del, get, set } from 'idb-keyval';

/*
 * The AI key is encrypted with a browser key that cannot be exported (AES-GCM).
 * It never goes into backups (its name does not start with "daybook."),
 * and the raw key cannot be read out of the browser's storage.
 */
const KEY_NAME = 'secret.aiKey.cryptoKey';
const VALUE_NAME = 'secret.aiKey.value';

async function cryptoKey(): Promise<CryptoKey> {
  const saved = await get<CryptoKey>(KEY_NAME);
  if (saved) return saved;
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ]);
  await set(KEY_NAME, key);
  return key;
}

export async function saveApiKey(apiKey: string): Promise<void> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await cryptoKey(),
    new TextEncoder().encode(apiKey),
  );
  await set(VALUE_NAME, { iv, data });
}

export async function loadApiKey(): Promise<string | null> {
  const saved = await get<{ iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer }>(VALUE_NAME);
  if (!saved) return null;
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: saved.iv },
      await cryptoKey(),
      saved.data,
    );
    return new TextDecoder().decode(plain);
  } catch {
    return null;
  }
}

export async function forgetApiKey(): Promise<void> {
  await del(VALUE_NAME);
}
