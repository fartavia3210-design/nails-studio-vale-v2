import { getSupabase } from '@/integrations/supabase/client';
import type { BusinessSettings, SettingsPayload } from '@/shared/types/database';

export const defaultSettings = {
  business_name: 'Nails Studio Vale',
  owner_name: 'Vale',
  currency: 'CRC',
  work_start: '08:00',
  work_end: '18:00',
  slot_minutes: 30
} as const;

export const getSettings = async (userId: string): Promise<BusinessSettings | null> => {
  const { data, error } = await getSupabase()
    .from('business_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const ensureSettings = async (userId: string): Promise<BusinessSettings> => {
  const existing = await getSettings(userId);
  if (existing) return existing;

  const { data, error } = await getSupabase()
    .from('business_settings')
    .insert({ user_id: userId, ...defaultSettings })
    .select('*')
    .single();

  if (error || !data) throw error ?? new Error('No se recibió la configuración creada.');
  return data;
};

export const updateSettings = async (
  userId: string,
  payload: SettingsPayload
): Promise<BusinessSettings> => {
  const { data, error } = await getSupabase()
    .from('business_settings')
    .update(payload)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error || !data) throw error ?? new Error('No se recibió la configuración actualizada.');
  return data;
};