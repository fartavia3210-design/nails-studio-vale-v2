import { useNavigate } from 'react-router';
import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useUpdateAppointmentStatus } from '@/features/appointments/hooks/useAppointments';
import { Badge } from '@/shared/components/ui/Badge';
import type { BadgeVariant } from '@/shared/components/ui/Badge';
import { ConfirmDialog } from '@/shared/components/feedback/Modal';
import { formatTime12h, formatTimeRange12h, toMinutes } from '@/shared/lib/time';
import { formatDateLong } from '@/shared/lib/date';
import { formatMoney } from '@/shared/lib/money';
import { appointmentStatusLabels } from '@/shared/constants/appointmentStatus';
import { paymentStatusLabels } from '@/shared/constants/paymentStatus';
import { useState } from 'react';
import type { AppointmentWithDetails, AppointmentStatus, PaymentStatus } from '@/shared/types/database';

const statusBadgeVariant: Record<string, BadgeVariant> = {
  scheduled: 'scheduled',
  confirmed: 'confirmed',
  completed: 'completed',
  canceled: 'canceled',
  no_show: 'no_show'
};

interface AppointmentCardProps {
  appointment: AppointmentWithDetails;
  currency: string;
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export const AppointmentCard = ({ appointment, currency, onDelete, showActions = true }: AppointmentCardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const updateStatus = useUpdateAppointmentStatus();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const durationMinutes = Math.max(15, toMinutes(appointment.end_time) - toMinutes(appointment.start_time));

  const handleStatusChange = async (status: AppointmentStatus) => {
    if (!user || updateStatus.isPending) return;

    const paymentStatus = appointment.payment_status as PaymentStatus | undefined;
    const payment_status: PaymentStatus | undefined = status === 'completed' ? 'paid' : paymentStatus;

    try {
      await updateStatus.mutateAsync({ id: appointment.id, status, payment_status });
      showToast(`Cita marcada como ${appointmentStatusLabels[status].toLowerCase()}.`);
    } catch {
      showToast('No se pudo actualizar el estado de la cita.', 'error');
    }
  };

  return (
    <article
      className={`bg-white rounded-2xl border p-4 shadow-[var(--shadow-card)] transition-all duration-200 hover:shadow-[var(--shadow-float)] ${
        ['canceled', 'no_show'].includes(appointment.status) ? 'opacity-60' : ''
      }`}
    >
      <div className="grid grid-cols-[4.2rem_1fr] gap-4">
        {/* Time block */}
        <div className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--surface-soft)] py-2 px-1 text-center">
          <strong className="text-sm font-extrabold text-[var(--primary-dark)] leading-tight">
            {formatTime12h(appointment.start_time)}
          </strong>
          <span className="text-[10px] text-[var(--text-muted)] font-semibold">
            {durationMinutes} min
          </span>
        </div>

        {/* Body */}
        <div className="min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[var(--text)] truncate leading-snug">
                {appointment.client?.full_name ?? 'Clienta sin nombre'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {appointment.service?.name ?? 'Servicio personalizado'}
              </p>
            </div>
            <Badge variant={statusBadgeVariant[appointment.status] ?? 'neutral'}>
              {appointmentStatusLabels[appointment.status]}
            </Badge>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 text-xs">
            <span className="font-bold text-[var(--text)]">{formatMoney(Number(appointment.price || 0), currency)}</span>
            <span className="text-[var(--border-strong)]">·</span>
            <span className={`font-semibold ${appointment.payment_status === 'paid' ? 'text-[var(--success-text)]' : 'text-[var(--warning-text)]'}`}>
              {paymentStatusLabels[appointment.payment_status]}
            </span>
            {appointment.client?.phone && (
              <>
                <span className="text-[var(--border-strong)]">·</span>
                <a
                  href={`tel:${appointment.client.phone}`}
                  className="text-[var(--primary-dark)] font-bold hover:underline"
                  aria-label={`Llamar a ${appointment.client.full_name}`}
                >
                  Llamar
                </a>
              </>
            )}
          </div>

          {appointment.notes && (
            <p className="text-xs text-[var(--text-muted)] line-clamp-2">{appointment.notes}</p>
          )}

          {showActions && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                onClick={() => navigate(`/citas?editar=${appointment.id}`)}
                className="px-3 py-1.5 rounded-lg bg-[var(--surface-soft)] text-[var(--primary-dark)] text-xs font-bold hover:bg-[var(--border-strong)] transition-colors"
              >
                Editar
              </button>

              {appointment.status === 'scheduled' && (
                <button
                  onClick={() => void handleStatusChange('confirmed')}
                  disabled={updateStatus.isPending}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition-colors disabled:opacity-50"
                >
                  Confirmar
                </button>
              )}

              {!['completed', 'canceled', 'no_show'].includes(appointment.status) && (
                <button
                  onClick={() => void handleStatusChange('completed')}
                  disabled={updateStatus.isPending}
                  className="px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 text-xs font-bold hover:bg-violet-100 transition-colors disabled:opacity-50"
                >
                  Realizada
                </button>
              )}

              {!['canceled', 'no_show'].includes(appointment.status) && (
                <button
                  onClick={() => setConfirmingCancel(true)}
                  disabled={updateStatus.isPending}
                  className="px-3 py-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger-text)] text-xs font-bold hover:bg-[var(--danger-border)] transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => setConfirmingDelete(true)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[var(--danger-border)] text-[var(--danger-text)] text-xs font-bold hover:bg-red-50 transition-colors"
                >
                  Eliminar
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cancel confirmation */}
      <ConfirmDialog
        isOpen={confirmingCancel}
        onClose={() => setConfirmingCancel(false)}
        onConfirm={() => {
          void handleStatusChange('canceled');
          setConfirmingCancel(false);
        }}
        title="Cancelar cita"
        message={`¿Deseas cancelar la cita de ${appointment.client?.full_name ?? 'esta clienta'} del ${formatDateLong(appointment.appointment_date)} a las ${formatTime12h(appointment.start_time)}?`}
        confirmText="Sí, cancelar"
        variant="danger"
        loading={updateStatus.isPending}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={confirmingDelete && Boolean(onDelete)}
        onClose={() => setConfirmingDelete(false)}
        onConfirm={() => {
          if (onDelete) {
            onDelete(appointment.id);
          }
          setConfirmingDelete(false);
        }}
        title="Eliminar cita"
        message={`Esta acción eliminará permanentemente la cita del ${formatDateLong(appointment.appointment_date)} a las ${formatTimeRange12h(appointment.start_time, appointment.end_time)}. No se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Conservar"
        variant="danger"
      />
    </article>
  );
};