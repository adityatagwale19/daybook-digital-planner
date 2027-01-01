import { describe, expect, it } from 'vitest';
import { initialState } from '@/store/appStore';
import {
  BackupError,
  decryptLegacyBackup,
  exportBackup,
  legacyToAppState,
  parseBackup,
  summarise,
} from './importBackup';

const legacyState = {
  v: 1,
  profile: { name: 'Aditya' },
  settings: { mode: 'dark', theme: 'paper', accent: 'plum', autoLock: 1, font: 'studio' },
  security: { pin: { algo: 'pbkdf2', salt: 'ab12', iter: 120000, hash: 'f'.repeat(64), len: 4 } },
  data: {
    tasks: [{ id: 't1' }, { id: 't2' }],
    habits: [{ id: 'h1' }],
    diary: { '2026-12-01': {} },
  },
};

const plainV1 = { app: 'daybook', format: 'plain-v1', exported: 1766000000000, state: legacyState };

/** Encrypts like the old app did, so we can test decryption. */
async function encryptLikeOldApp(obj: unknown, password: string) {
  const toB64 = (u8: Uint8Array) => btoa(String.fromCharCode(...u8));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1000 },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(JSON.stringify(obj)),
  );
  return {
    app: 'daybook',
    format: 'encrypted-v1',
    exported: 1,
    kdf: 'PBKDF2-SHA256',
    iter: 1000,
    salt: toB64(salt),
    iv: toB64(iv),
    data: toB64(new Uint8Array(ct)),
  };
}

describe('parseBackup', () => {
  it('rejects files that are not Daycraft backups', () => {
    expect(() => parseBackup('not json')).toThrow(BackupError);
    expect(() => parseBackup('{"hello":1}')).toThrow(BackupError);
  });

  it('recognises an old plain backup', () => {
    expect(parseBackup(JSON.stringify(plainV1)).kind).toBe('legacy');
  });

  it('round-trips a backup made by this app', () => {
    const state = { ...initialState, profile: { name: 'Riya' } };
    const parsed = parseBackup(exportBackup(state));
    expect(parsed.kind).toBe('current');
    if (parsed.kind === 'current') expect(parsed.state.profile.name).toBe('Riya');
  });
});

describe('legacyToAppState', () => {
  it('keeps the name, look, PIN hash and feature data', () => {
    const state = legacyToAppState(plainV1.state as never);
    expect(state.profile.name).toBe('Aditya');
    expect(state.settings).toMatchObject({
      mode: 'dark',
      theme: 'paper',
      accent: 'plum',
      autoLockMinutes: 1,
    });
    expect(state.security.pin).toMatchObject({
      algo: 'pbkdf2-sha256',
      salt: 'ab12',
      iterations: 120000,
      length: 4,
    });
    expect(summarise(state, 1)).toMatchObject({
      tasks: 2,
      habits: 1,
      diaryEntries: 1,
      hasPin: true,
    });
  });

  it('falls back to defaults for unknown settings and drops old SHA PINs', () => {
    const state = legacyToAppState({
      v: 1,
      settings: { accent: 'neon', theme: 'graphite' },
      security: { pin: { algo: 'sha', salt: 'x', iter: 4000, hash: 'y', len: 4 } },
    } as never);
    expect(state.settings.accent).toBe('orange');
    expect(state.settings.theme).toBe('studio');
    expect(state.security.pin).toBeNull();
  });
});

describe('decryptLegacyBackup', () => {
  it('opens an encrypted backup with the right password', async () => {
    const file = await encryptLikeOldApp(plainV1, 'correct horse');
    const parsed = parseBackup(JSON.stringify(file));
    expect(parsed.kind).toBe('encrypted');
    if (parsed.kind !== 'encrypted') return;

    const opened = await decryptLegacyBackup(parsed.backup, 'correct horse');
    expect(opened.state.profile?.name).toBe('Aditya');
    await expect(decryptLegacyBackup(parsed.backup, 'wrong')).rejects.toThrow(BackupError);
  });
});
