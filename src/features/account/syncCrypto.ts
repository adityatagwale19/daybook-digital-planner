/*
 * End-to-end encryption for cloud sync. The sync passphrase never leaves this device and
 * is never saved; the server only ever stores encrypted text it cannot read.
 */
const ITERATIONS = 600_000;
const enc = new TextEncoder();

const toB64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromB64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export interface SealedBox {
  v: 1;
  salt: string;
  iv: string;
  iterations: number;
  data: string;
}

export async function seal(
  plain: string,
  passphrase: string,
  iterations = ITERATIONS,
): Promise<SealedBox> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, iterations);
  const data = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain)),
  );
  // btoa with spread can overflow on large data, so encode in chunks.
  let bin = '';
  for (let i = 0; i < data.length; i += 0x8000)
    bin += String.fromCharCode(...data.subarray(i, i + 0x8000));
  return { v: 1, salt: toB64(salt), iv: toB64(iv), iterations, data: btoa(bin) };
}

/** Throws if the passphrase is wrong or the data was changed. */
export async function open(box: SealedBox, passphrase: string): Promise<string> {
  const key = await deriveKey(passphrase, fromB64(box.salt), box.iterations);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(box.iv) },
    key,
    fromB64(box.data),
  );
  return new TextDecoder().decode(plain);
}
