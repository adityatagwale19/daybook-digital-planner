import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Accounts are optional. Without these two settings Daycraft works fully on this device,
 * and the account card explains that sign-in is not set up.
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' },
      })
    : null;

export const accountsEnabled = supabase !== null;
