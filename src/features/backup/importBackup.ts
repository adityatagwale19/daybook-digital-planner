import {
  ACCENTS,
  LIGHT_THEMES,
  type AccentId,
  type ColorMode,
  type LightThemeId,
} from '@/lib/theme';
import { initialState } from '@/store/appStore';
import type { AppState, PinHash } from '@/store/types';
import {
  encryptedV1Schema,
  plainV1Schema,
  plainV2Schema,
  type EncryptedV1,
  type LegacyState,
  type PlainV1,
} from './backupFormat';

export type ParsedBackup =
  | { kind: 'legacy'; backup: PlainV1 }
  | { kind: 'encrypted'; backup: EncryptedV1 }
  | { kind: 'current'; state: AppState; exported: number };

export class BackupError extends Error {}

/** Works out what kind of backup a file is. Throws BackupError if it isn't one. */
export function parseBackup(text: string): ParsedBackup {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new BackupError('That file isn’t a Daycraft backup.');
  }

  const encrypted = encryptedV1Schema.safeParse(json);
  if (encrypted.success) return { kind: 'encrypted', backup: encrypted.data };

  const legacy = plainV1Schema.safeParse(json);
  if (legacy.success) return { kind: 'legacy', backup: legacy.data };

  const current = plainV2Schema.safeParse(json);
  if (current.success) {
    const s = current.data.state;
    return {
      kind: 'current',
      exported: current.data.exported,
      state: {
        profile: s.profile,
        settings: { ...initialState.settings, ...s.settings },
        security: { ...initialState.security, ...s.security },
        legacyData: s.legacyData,
      },
    };
  }

  throw new BackupError('That file isn’t a Daycraft backup.');
}

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** Decrypts an encrypted backup from the old app (AES-GCM, key from PBKDF2-SHA256). */
export async function decryptLegacyBackup(backup: EncryptedV1, password: string): Promise<PlainV1> {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(backup.salt), iterations: backup.iter },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );

  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(backup.iv) },
      key,
      fromBase64(backup.data),
    );
  } catch {
    throw new BackupError('Wrong password, or the file is damaged.');
  }

  const parsed = plainV1Schema.safeParse(JSON.parse(new TextDecoder().decode(plain)));
  if (!parsed.success) throw new BackupError('The backup opened but its contents look wrong.');
  return parsed.data;
}

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

/** Turns the old app's state into this app's state. Feature data is kept for later migration. */
export function legacyToAppState(state: LegacyState, images?: Record<string, unknown>): AppState {
  const oldPin = state.security?.pin;
  // Only PBKDF2 PINs can be checked here. Very old SHA fallback PINs need to be set again.
  const pin: PinHash | null =
    oldPin && oldPin.algo === 'pbkdf2'
      ? {
          algo: 'pbkdf2-sha256',
          salt: oldPin.salt,
          iterations: oldPin.iter,
          hash: oldPin.hash,
          length: oldPin.len,
        }
      : null;

  const s = state.settings ?? {};
  return {
    profile: { name: state.profile?.name ?? '' },
    settings: {
      mode: pick<ColorMode>(s.mode, ['light', 'dark', 'auto'], initialState.settings.mode),
      theme: pick(s.theme, Object.keys(LIGHT_THEMES) as LightThemeId[], 'studio'),
      accent: pick(s.accent, Object.keys(ACCENTS) as AccentId[], 'orange'),
      autoLockMinutes: s.autoLock ?? initialState.settings.autoLockMinutes,
      onboarded: true,
      hiddenPages: [],
    },
    security: { ...initialState.security, pin },
    legacyData: { ...(state.data ?? {}), ...(images ? { images } : {}) },
  };
}

export interface BackupSummary {
  exported: number;
  name: string;
  tasks: number;
  habits: number;
  diaryEntries: number;
  hasPin: boolean;
}

const count = (value: unknown) =>
  Array.isArray(value)
    ? value.length
    : value && typeof value === 'object'
      ? Object.keys(value).length
      : 0;

/** A short summary to show before the user confirms a restore. */
export function summarise(state: AppState, exported: number): BackupSummary {
  const data = state.legacyData ?? {};
  return {
    exported,
    name: state.profile.name,
    tasks: count(data.tasks),
    habits: count(data.habits),
    diaryEntries: count(data.diary),
    hasPin: state.security.pin !== null,
  };
}

/** Builds a backup file of the current state. */
export function exportBackup(state: AppState): string {
  return JSON.stringify({
    app: 'daybook',
    format: 'plain-v2',
    exported: Date.now(),
    state: {
      profile: state.profile,
      settings: state.settings,
      security: state.security,
      legacyData: state.legacyData,
    },
  });
}
