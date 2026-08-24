import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useAppointments, useDeleteAppointment } from '@/features/appointments/hooks/useAppointments';
import { useClients } from '@/features/clients/hooks/useClients';
import { useServices } from '@/features/services/hooks/useServices';
import { useAppointmentsRealtime } from '@/features/appointments/hooks/useAppointmentsRealtime';

import { AppointmentFormModal } from '../components/AppointmentFormModal';
import { AppointmentCard } from '../components/AppointmentCard';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { Button } from '@/shared/components/ui/Button';
import { ConfirmDialog } from '@/shared/components/feedback/Modal';

import { formatDateLong, todayISO, sortByStartTime } from '@/shared/lib/date';
import { useSearchParams } from 'react-router';
import { useState, useMemo } from 'react';
import type { AppointmentWithDetails } from '@/shared/types/database';

export const AppointmentsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const editId = searchParams.get('editar');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const settingsQuery = useSettings(user?.id);
  const appointmentsQuery = useAppointments();
  const clientsQuery = useClients();
  const servicesQuery = useServices();

  useAppointmentsRealtime(user?.id);

  const deleteAppointmentMutation = useDeleteAppointment();

  const loading =
    settingsQuery.isLoading ||
    appointmentsQuery.isLoading ||
    clientsQuery.isLoading ||
    servicesQuery.isLoading;

  const settings = settingsQuery.data;
  const appointments = appointmentsQuery.data ?? [];
  const clients = clientsQuery.data ?? [];
  const services = servicesQuery.data ?? [];

  const appointmentsWithDetails = useMemo<AppointmentWithDetails[]>(() => {
    return sortByStartTime(appointments).map((appointment) => ({
      ...appointment,
      client: clients.find((client) => client.id === appointment.client_id),
      service: services.find((service) => service.id === appointment.service_id) ?? null
    }));
  }, [appointments, clients, services]);

  // Group by upcoming vs past
  const today = todayISO();
  const todayAppointments = appointmentsWithDetails.filter((a) => a.appointment_date === today);
  const upcomingAppointments = appointmentsWithDetails.filter((a) => a.appointment_date > today).slice(0, 20);
  const pastAppointments = appointmentsWithDetails
    .filter((a) => a.appointment_date < today)
    .sort((a, b) => b.appointment_date.localeCompare(a.appointment_date))
    .slice(0, 10);

  const handleDelete = async () => {
    if (!deleteId || deleteAppointmentMutation.isPending) return;
    try {
      await deleteAppointmentMutation.mutateAsync(deleteId);
      showToast('Cita eliminada correctamente.');
    } catch {
      showToast('No se pudo eliminar la cita.', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  if (loading || !settings) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Cargando citas">
        <div className="h-12 rounded-2xl bg-white animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-white animate-pulse" />
        ))}
      </div>
    );
  }

  const appointmentToDelete = appointmentsWithDetails.find((a) => a.id === deleteId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Citas</p>
          <h2 className="text-xl font-bold tracking-tight">
            {appointmentsWithDetails.length} {appointmentsWithDetails.length === 1 ? 'cita registrada' : 'citas registradas'}
          </h2>
        </div>
        <Button onClick={() => setSearchParams({ nueva: '1', fecha: today })}>Nueva</Button>
      </section>

      {/* Form modal (create/edit) */}
      <AppointmentFormModal
        open={Boolean(searchParams.get('nueva')) || Boolean(editId)}
        onClose={() => setSearchParams({ fecha: today }, { replace: true })}
        editAppointmentId={editId}
        defaultDate={today}
      />

      {/* Today */}
      {todayAppointments.length > 0 && (
        <section>
          <h3 className="eyebrow mb-2.5">Hoy · {formatDateLong(today)}</h3>
          <div className="space-y-3">
            {todayAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                currency={settings.currency}
                onDelete={setDeleteId}
              />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming */}
      {upcomingAppointments.length > 0 && (
        <section>
          <h3 className="eyebrow mb-2.5">Próximas citas</h3>
          <div className="space-y-3">
            {upcomingAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                currency={settings.currency}
                onDelete={setDeleteId}
              />
            ))}
          </div>
        </section>
      )}

      {/* Empty */}
      {todayAppointments.length === 0 && upcomingAppointments.length === 0 && (
        <EmptyState
          title="No hay próximas citas"
          text="Agenda tu primera cita para comenzar a organizar tu semana."
          actionLabel="Crear primera cita"
          onAction={() => setSearchParams({ nueva: '1', fecha: today })}
        />
      )}

      {/* History */}
      {pastAppointments.length > 0 && (
        <section>
          <h3 className="eyebrow mb-2.5">Historial reciente</h3>
          <div className="space-y-3 opacity-80">
            {pastAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} currency={settings.currency} showActions={false} />
            ))}
          </div>
        </section>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Eliminar cita"
        message={
          appointmentToDelete
            ? `¿Eliminar permanentemente la cita de ${appointmentToDelete.client?.full_name ?? 'esta clienta'} del ${formatDateLong(appointmentToDelete.appointment_date)}? Esta acción no se puede deshacer.`
            : ''
        }
        confirmText="Eliminar"
        variant="danger"
        loading={deleteAppointmentMutation.isPending}
      />
    </div>
  );
};