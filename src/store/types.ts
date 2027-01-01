import type { ThemeSettings } from '@/lib/theme';

export interface Profile {
  name: string;
}

export interface Settings extends ThemeSettings {
  /** Minutes in the background before the app locks again. 0 locks right away. */
  autoLockMinutes: number;
  /** The welcome flow has been finished (or skipped). */
  onboarded: boolean;
  /** Pages the user chose to hide from the menus. */
  hiddenPages: string[];
  /** Pages starred on the Everything page, shown first. */
  pinnedPages?: string[];
  /** Sidebar groups folded away on laptops. */
  closedGroups?: string[];
  /** Pages that ask for the PIN each time they're opened in a session. */
  lockedPages?: string[];
  /** Text size: 'small' | 'normal' | 'large'. */
  textSize?: 'small' | 'normal' | 'large';
  /** Bottom-bar tabs on phones (two on each side of the + button). */
  tabs?: string[];
  /** Order of the cards on Today, and the ones turned off. */
  todayCards?: string[];
  todayOff?: string[];
  /** How much space between things. */
  density?: 'compact' | 'normal' | 'comfy';
  /** What the person does: student, office… Picks pages, tabs and Today cards. */
  roles?: string[];
}

/** A salted PIN hash. The PIN itself is never stored. */
export interface PinHash {
  algo: 'pbkdf2-sha256';
  salt: string;
  iterations: number;
  hash: string;
  length: number;
}

export interface Security {
  pin: PinHash | null;
  failedTries: number;
  /** Rounds of 5 wrong tries so far. Each round doubles the wait. */
  strikes: number;
  lockedUntil: number;
}

export interface AppState {
  profile: Profile;
  settings: Settings;
  security: Security;
  /**
   * Data imported from the original single-file Daybook.
   * Each feature moves its own part out of here as it is rebuilt.
   */
  legacyData: Record<string, unknown> | null;
}
