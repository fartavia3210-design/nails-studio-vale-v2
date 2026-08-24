import { getSupabase } from '@/integrations/supabase/client';

export const signIn = async (email: string, password: string) => {
  const supabase = getSupabase();
  return supabase.auth.signInWithPassword({ email, password });
};

export const signOut = async () => {
  const supabase = getSupabase();
  return supabase.auth.signOut();
};

export const getSession = async () => {
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  return data.session;
};