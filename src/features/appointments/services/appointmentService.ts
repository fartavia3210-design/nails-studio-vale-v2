import { getSupabase } from '@/integrations/supabase/client';
import type { Appointment, NewAppointmentPayload, UpdateAppointmentPayload, AppointmentStatus, PaymentStatus } from '@/shared/types/database';

export const listAppointments = async (): Promise<Appointment[]> => {
  const { data, error } = await getSupabase()
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) throw error;
  return data ?? [];
};

export const saveAppointment = async (id: string | null, payload: NewAppointmentPayload): Promise<Appointment> => {
  const supabase = getSupabase();
  const request = id
    ? supabase.from('appointments').update(payload as UpdateAppointmentPayload).eq('id', id)
    : supabase.from('appointments').insert(payload);

  const { data, error } = await request.select('*').single();
  if (error || !data) throw error ?? new Error('No se recibió la cita guardada.');
  return data;
};

export const updateAppointmentStatus = async (
  id: string,
  status: AppointmentStatus,
  payment_status?: PaymentStatus
): Promise<Appointment> => {
  const { data, error } = await getSupabase()
    .from('appointments')
    .update({ status, ...(payment_status ? { payment_status } : {}) })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw error ?? new Error('No se recibió la cita actualizada.');
  return data;
};

export const deleteAppointment = async (id: string): Promise<void> => {
  const { error } = await getSupabase().from('appointments').delete().eq('id', id);
  if (error) throw error;
};