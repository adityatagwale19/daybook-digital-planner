import type { PinHash } from '@/store/types';

/**
 * PIN hashing with PBKDF2-SHA-256 from the Web Crypto API.
 *
 * The PIN itself is never stored. We keep a random salt and the hash.
 * The salt is a hex string fed in as text, the same way the original
 * single-file Daybook did it, so PINs from old backups still work.
 */

/** OWASP's 2023 recommendation for PBKDF2-HMAC-SHA256. */
export const PIN_ITERATIONS = 600_000;

const toHex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');

export function randomSalt(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

export async function derivePinHash(
  pin: string,
  salt: string,
  iterations: number,
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations },
    key,
    256,
  );
  return toHex(bits);
}

export async function createPinHash(pin: string, iterations = PIN_ITERATIONS): Promise<PinHash> {
  const salt = randomSalt();
  return {
    algo: 'pbkdf2-sha256',
    salt,
    iterations,
    hash: await derivePinHash(pin, salt, iterations),
    length: pin.length,
  };
}

/** Compares every character so the time taken does not hint at how close a guess was. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyPin(pin: string, stored: PinHash): Promise<boolean> {
  const hash = await derivePinHash(pin, stored.salt, stored.iterations);
  return sameText(hash, stored.hash);
}

export const isValidPin = (pin: string) => /^\d{4,6}$/.test(pin);

/** Seconds to wait after each round of 5 wrong tries: 30s, 60s, 2m ... up to 15 minutes. */
export function lockoutSeconds(strikes: number): number {
  return Math.min(30 * 2 ** (strikes - 1), 900);
}
