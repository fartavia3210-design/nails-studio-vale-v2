import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/shared/types/database.types';
import { env, isSupabaseConfigured } from '@/config/env';

export let supabase: SupabaseClient<Database> | null = null;

if (isSupabaseConfigured) {
  supabase = createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
}

export const getSupabase = (): SupabaseClient<Database> => {
  if (!supabase) {
    throw new Error('Supabase no está configurado. Revisa VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY.');
  }
  return supabase;
};