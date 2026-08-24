import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabase } from '@/integrations/supabase/client';
import { appointmentsKeys } from './useAppointments';

/**
 * Suscripción Realtime a cambios en la tabla `appointments` del usuario autenticado.
 * Cuando WhatsApp/IA/otra sesión inserta o modifica una cita, la PWA se actualiza sola.
 */
export const useAppointmentsRealtime = (userId: string | undefined) => {
  const qc = useQueryClient();

  useEffect(() => {
    if (!userId) return;

    const supabase = getSupabase();
    let channel: RealtimeChannel | null = null;

    channel = supabase
      .channel(`appointments-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments', filter: `user_id=eq.${userId}` },
        () => {
          void qc.invalidateQueries({ queryKey: appointmentsKeys.all });
        }
      )
      .subscribe((status: string) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error('[Realtime] Error de canal:', status);
        }
      });

    return () => {
      if (channel) void supabase.removeChannel(channel);
    };
  }, [userId, qc]);
};