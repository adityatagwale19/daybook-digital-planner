import { supabase } from '@/lib/supabase/client';
import { exportFullBackup, parseFullBackup, restoreFullBackup } from '@/features/backup/fullBackup';
import { open, seal, type SealedBox } from './syncCrypto';

/** One encrypted copy of everything per account, in the "vaults" table (see supabase/schema.sql). */
export async function uploadVault(userId: string, passphrase: string): Promise<number> {
  if (!supabase) throw new Error('Sign-in is not set up.');
  const box = await seal(await exportFullBackup(), passphrase);
  const updated = new Date().toISOString();
  const { error } = await supabase
    .from('vaults')
    .upsert({ user_id: userId, box, updated_at: updated });
  if (error) throw new Error(error.message);
  return Date.parse(updated);
}

export async function vaultInfo(userId: string): Promise<{ updated: number } | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('vaults')
    .select('updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { updated: Date.parse(data.updated_at as string) } : null;
}

/** Downloads, decrypts and restores. The app reloads afterwards. */
export async function downloadVault(userId: string, passphrase: string): Promise<void> {
  if (!supabase) throw new Error('Sign-in is not set up.');
  const { data, error } = await supabase
    .from('vaults')
    .select('box')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error('Nothing saved in the cloud yet.');
  let text: string;
  try {
    text = await open(data.box as SealedBox, passphrase);
  } catch {
    throw new Error('That sync passphrase is not right.');
  }
  const backup = parseFullBackup(JSON.parse(text));
  if (!backup) throw new Error('The cloud copy could not be read.');
  await restoreFullBackup(backup);
}
