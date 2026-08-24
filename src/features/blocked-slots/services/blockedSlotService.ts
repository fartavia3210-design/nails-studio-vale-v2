import { getSupabase } from '@/integrations/supabase/client';
import type { BlockedSlot, NewBlockedSlotPayload } from '@/shared/types/database';

export const listBlockedSlots = async (): Promise<BlockedSlot[]> => {
  const { data, error } = await getSupabase()
    .from('blocked_slots')
    .select('*')
    .order('block_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) throw error;
  return data ?? [];
};

export const createBlockedSlot = async (payload: NewBlockedSlotPayload): Promise<BlockedSlot> => {
  const { data, error } = await getSupabase().from('blocked_slots').insert(payload).select('*').single();
  if (error || !data) throw error ?? new Error('No se recibió el bloqueo creado.');
  return data;
};

export const deleteBlockedSlot = async (id: string): Promise<void> => {
  const { error } = await getSupabase().from('blocked_slots').delete().eq('id', id);
  if (error) throw error;
};