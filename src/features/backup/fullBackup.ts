import { entries, set } from 'idb-keyval';

/**
 * Full backup: every saved store (tasks, money, diary...), not just settings.
 * Photos and voice notes are stored as separate blobs and are not included,
 * so the file stays small enough to email or keep in Drive.
 */
const isStateKey = (key: IDBValidKey): key is string =>
  typeof key === 'string' &&
  key.startsWith('daybook.') &&
  !key.startsWith('daybook.img.') &&
  !key.startsWith('daybook.voice.');

export async function exportFullBackup(): Promise<string> {
  const stores: Record<string, string> = {};
  for (const [key, value] of await entries()) {
    if (isStateKey(key) && typeof value === 'string') stores[key] = value;
  }
  return JSON.stringify({ app: 'daybook', format: 'full-v1', exported: Date.now(), stores });
}

export interface FullBackup {
  exported: number;
  stores: Record<string, string>;
}

export function parseFullBackup(json: unknown): FullBackup | null {
  if (!json || typeof json !== 'object') return null;
  const b = json as { app?: unknown; format?: unknown; exported?: unknown; stores?: unknown };
  if (b.app !== 'daybook' || b.format !== 'full-v1' || !b.stores || typeof b.stores !== 'object')
    return null;
  const stores: Record<string, string> = {};
  for (const [k, v] of Object.entries(b.stores as Record<string, unknown>)) {
    // Only our own keys, and only text that parses as JSON.
    if (!isStateKey(k) || typeof v !== 'string') continue;
    try {
      JSON.parse(v);
      stores[k] = v;
    } catch {
      /* skip damaged entries */
    }
  }
  return { exported: typeof b.exported === 'number' ? b.exported : 0, stores };
}

/** Writes every store from the backup, then reloads so all pages read the restored data. */
export async function restoreFullBackup(backup: FullBackup): Promise<void> {
  for (const [k, v] of Object.entries(backup.stores)) await set(k, v);
  window.location.reload();
}

/** Counts the main things in a full backup, for the confirm message. */
export function summariseFull(backup: FullBackup): string {
  const count = (key: string, field: string) => {
    try {
      const v = JSON.parse(backup.stores[key] ?? '{}')?.state?.[field];
      return Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0;
    } catch {
      return 0;
    }
  };
  return [
    `${count('daybook.tasks', 'tasks')} tasks`,
    `${count('daybook.habits', 'habits')} habits`,
    `${count('daybook.diary', 'entries')} diary entries`,
    `${count('daybook.money', 'transactions')} money entries`,
    `${count('daybook.notes', 'notes')} notes`,
  ].join(', ');
}
