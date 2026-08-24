import { getSupabase } from '@/integrations/supabase/client';
import type { Service, NewServicePayload, UpdateServicePayload } from '@/shared/types/database';

export const listServices = async (): Promise<Service[]> => {
  const { data, error } = await getSupabase().from('services').select('*').order('name');
  if (error) throw error;
  return data ?? [];
};

export const createService = async (payload: NewServicePayload): Promise<Service> => {
  const { data, error } = await getSupabase().from('services').insert(payload).select('*').single();
  if (error || !data) throw error ?? new Error('No se recibió el servicio creado.');
  return data;
};

export const updateService = async (id: string, payload: UpdateServicePayload): Promise<Service> => {
  const { data, error } = await getSupabase()
    .from('services')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error || !data) throw error ?? new Error('No se recibió el servicio actualizado.');
  return data;
};

export const toggleServiceActive = async (id: string, active: boolean): Promise<Service> =>
  updateService(id, { active });

export const deleteService = async (id: string): Promise<void> => {
  const { error } = await getSupabase().from('services').delete().eq('id', id);
  if (error) throw error;
};