import { getSupabase } from '@/integrations/supabase/client';
import type { Client, NewClientPayload, UpdateClientPayload } from '@/shared/types/database';

export const listClients = async (): Promise<Client[]> => {
  const { data, error } = await getSupabase()
    .from('clients')
    .select('*')
    .order('full_name', { ascending: true });

  if (error) throw error;
  return data ?? [];
};

export const getClient = async (id: string): Promise<Client | null> => {
  const { data, error } = await getSupabase().from('clients').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
};

export const createClient = async (payload: NewClientPayload): Promise<Client> => {
  const { data, error } = await getSupabase().from('clients').insert(payload).select('*').single();
  if (error || !data) throw error ?? new Error('No se recibió la clienta creada.');
  return data;
};

export const saveClient = async (id: string, payload: NewClientPayload): Promise<Client> => {
  const request = id
    ? getSupabase().from('clients').update(payload).eq('id', id).select('*').single()
    : getSupabase().from('clients').insert(payload).select('*').single();

  const { data, error } = await request;
  if (error || !data) throw error ?? new Error('No se recibió la clienta guardada.');
  return data;
};

export const updateClient = async (id: string, payload: UpdateClientPayload): Promise<Client> => {
  const { data, error } = await getSupabase()
    .from('clients')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error || !data) throw error ?? new Error('No se recibió la clienta actualizada.');
  return data;
};

export const deleteClient = async (id: string): Promise<void> => {
  const { error } = await getSupabase().from('clients').delete().eq('id', id);
  if (error) throw error;
};