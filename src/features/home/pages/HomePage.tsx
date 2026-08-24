import { useMemo } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useAppointments } from '@/features/appointments/hooks/useAppointments';
import { useClients } from '@/features/clients/hooks/useClients';
import { useBlockedSlots } from '@/features/blocked-slots/hooks/useBlockedSlots';
import { useServices } from '@/features/services/hooks/useServices';
import { useAppointmentsRealtime } from '@/features/appointments/hooks/useAppointmentsRealtime';

import { AppointmentCard } from '@/features/appointments/components/AppointmentCard';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { AppointmentCardSkeleton } from '@/shared/components/feedback/LoadingSkeleton';
import { Button } from '@/shared/components/ui/Button';

import { formatDateLong, todayISO, getWeekDates, formatShortWeekDayUpper, getDayNumber, sortByStartTime } from '@/shared/lib/date';
import { formatMoney } from '@/shared/lib/money';
import type { AppointmentWithDetails } from '@/shared/types/database';

export const HomePage = () => {
  const navigate = (path: string) => window.location.href = path;
  const { user } = useAuth();
  const { showToast } = useToast();

  const settingsQuery = useSettings(user?.id);
  const appointmentsQuery = useAppointments();
  const clientsQuery = useClients();
  const blockedSlotsQuery = useBlockedSlots();
  const servicesQuery = useServices();

  useAppointmentsRealtime(user?.id);

  const loading =
    settingsQuery.isLoading || appointmentsQuery.isLoading || clientsQuery.isLoading || blockedSlotsQuery.isLoading || servicesQuery.isLoading;

  const settings = settingsQuery.data;
  const appointments = appointmentsQuery.data ?? [];
  const clients = clientsQuery.data ?? [];
  const blockedSlots = blockedSlotsQuery.data ?? [];
  const services = servicesQuery.data ?? [];

  const appointmentsWithDetails = useMemo<AppointmentWithDetails[]>(() => {
    return sortByStartTime(appointments).map((appointment) => ({
      ...appointment,
      client: clients.find((client) => client.id === appointment.client_id),
      service: services.find((service) => service.id === appointment.service_id) ?? null
    }));
  }, [appointments, clients, services]);

  const todayAppointments = useMemo(
    () => appointmentsWithDetails.filter((a) => a.appointment_date === todayISO()),
    [appointmentsWithDetails]
  );

  const monthRevenue = useMemo(() => {
    if (!settings) return 0;
    const monthKey = todayISO().slice(0, 7);
    return appointments
      .filter((a) => a.appointment_date.startsWith(monthKey))
      .filter((a) => a.status === 'completed' || a.payment_status === 'paid')
      .reduce((sum, a) => sum + Number(a.price || 0), 0);
  }, [appointments, settings]);

  const pendingConfirmations = appointments.filter((a) => a.status === 'scheduled').length;

  const weekOverview = useMemo(() => {
    return getWeekDates(todayISO()).map((date) => {
      const dayAppointments = appointmentsWithDetails.filter((a) => a.appointment_date === date);
      const activeCount = dayAppointments.filter(
        (a) => !['canceled', 'no_show'].includes(a.status)
      ).length;
      const revenue = dayAppointments
        .filter((a) => a.status !== 'canceled' && a.status !== 'no_show')
        .reduce((sum, a) => sum + Number(a.price || 0), 0);
      const hasBlocks = blockedSlots.some((slot) => slot.block_date === date);
      return { date, activeCount, revenue, hasBlocks };
    });
  }, [appointmentsWithDetails, blockedSlots]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Cargando inicio">
        <div className="h-32 rounded-2xl bg-[var(--surface-soft)] animate-pulse" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-24 rounded-2xl bg-white animate-pulse" />
          <div className="h-24 rounded-2xl bg-white animate-pulse" />
          <div className="h-24 rounded-2xl bg-white animate-pulse" />
        </div>
        <AppointmentCardSkeleton />
        <AppointmentCardSkeleton />
      </div>
    );
  }

  if (!settings) {
    return (
      <EmptyState
        title="Configuración no disponible"
        text="No se pudo cargar la configuración del negocio. Intenta recargar la página."
        actionLabel="Recargar"
        onAction={() => window.location.reload()}
      />
    );
  }

  if (appointmentsQuery.isError) {
    showToast('No se pudieron cargar las citas.', 'error');
  }

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="rounded-[var(--radius-xl)] p-5 bg-gradient-to-br from-[var(--primary)] to-[#f08aa7] text-white shadow-[var(--shadow-brand)] animate-in duration-300">
        <p className="text-sm opacity-90 font-semibold">{formatDateLong(todayISO())}</p>
        <h2 className="text-3xl font-extrabold tracking-tight mt-1 mb-2">
          Hola, {settings.owner_name}
        </h2>
        <span className="text-sm font-semibold opacity-95">
          {todayAppointments.length === 0
            ? 'Día libre: no tienes citas hoy.'
            : `Tienes ${todayAppointments.length} ${todayAppointments.length === 1 ? 'cita' : 'citas'} para hoy.`}
        </span>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-3" aria-label="Resumen mensual">
        <StatCard label="Ingresos mes" value={formatMoney(monthRevenue, settings.currency)} />
        <StatCard label="Por confirmar" value={String(pendingConfirmations)} accent={pendingConfirmations > 0} />
        <StatCard label="Clientes" value={String(clients.length)} />
      </section>

      {/* Citas de hoy */}
      <section>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <p className="eyebrow">Hoy</p>
            <h2 className="text-xl font-bold tracking-tight">Citas del día</h2>
          </div>
          <Button size="sm" onClick={() => navigate('/citas')}>
            Nueva cita
          </Button>
        </div>

        {todayAppointments.length === 0 ? (
          <EmptyState
            title="Día libre"
            text="Todavía no tienes citas para hoy. Aprovecha para descansar o agendar nuevas citas."
            actionLabel="Agendar cita"
            onAction={() => navigate('/citas')}
          />
        ) : (
          <div className="space-y-3">
            {todayAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} currency={settings.currency} />
            ))}
          </div>
        )}
      </section>

      {/* Semana */}
      <section className="bg-white/70 border border-[var(--border)] rounded-[var(--radius-lg)] p-4 shadow-[var(--shadow-card)]">
        <div className="mb-3">
          <p className="eyebrow">Semana</p>
          <h2 className="text-lg font-bold tracking-tight">Horario semanal</h2>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {weekOverview.map((day) => (
            <button
              key={day.date}
              onClick={() => navigate(`/calendario?fecha=${day.date}`)}
              className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border transition-all ${
                day.date === todayISO()
                  ? 'border-[var(--primary)] bg-[var(--surface-soft)]'
                  : day.activeCount > 0
                    ? 'border-transparent bg-[var(--primary-soft)]'
                    : 'border-transparent bg-white hover:bg-[var(--surface-soft)]'
              }`}
              aria-label={`${formatShortWeekDayUpper(day.date)} ${getDayNumber(day.date)}: ${day.activeCount} ${day.activeCount === 1 ? 'cita' : 'citas'}${day.hasBlocks ? ', bloqueado' : ''}`}
            >
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)]">{formatShortWeekDayUpper(day.date)}</span>
              <strong className="text-base leading-none">{getDayNumber(day.date)}</strong>
              <span className="text-[9px] font-bold text-[var(--primary-dark)]">
                {day.activeCount > 0 ? `${day.activeCount}c` : ''}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

// Helper components
const StatCard = ({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) => (
  <article className={`rounded-2xl p-3 border shadow-[var(--shadow-card)] ${accent ? 'bg-[var(--surface-soft)] border-[var(--primary)]/30' : 'bg-white border-[var(--border)]'}`}>
    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-1">{label}</span>
    <strong className="block text-lg font-bold leading-tight truncate">{value}</strong>
  </article>
);