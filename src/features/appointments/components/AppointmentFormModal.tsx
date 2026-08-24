import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useAppointments, useCreateAppointment, useUpdateAppointment } from '../hooks/useAppointments';
import { useClients } from '@/features/clients/hooks/useClients';
import { useServices } from '@/features/services/hooks/useServices';
import { useBlockedSlots } from '@/features/blocked-slots/hooks/useBlockedSlots';

import { Modal } from '@/shared/components/feedback/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { TimeSelect } from '@/shared/components/ui/TimeSelect';

import { emptyAppointmentForm, type AppointmentFormValues } from '@/shared/constants/defaultValues';
import { appointmentStatusLabels, appointmentStatusOrder } from '@/shared/constants/appointmentStatus';
import { paymentStatusLabels, paymentStatusOrder } from '@/shared/constants/paymentStatus';
import { validateAppointmentForm } from '../validators/appointmentValidator';
import { mapAppointmentFormToPayload } from '../mappers/appointmentMapper';
import { mapAppointmentToFormValues } from '../mappers/appointmentMapper';
import { addMinutesToTime, formatTime12h, formatTimeRange12h } from '@/shared/lib/time';
import { formatMoney } from '@/shared/lib/money';
import type { AppointmentStatus, PaymentStatus } from '@/shared/types/database';

interface AppointmentFormModalProps {
  open: boolean;
  onClose: () => void;
  editAppointmentId?: string | null;
  defaultDate?: string;
}

export const AppointmentFormModal = ({ open, onClose, editAppointmentId, defaultDate }: AppointmentFormModalProps) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const settingsQuery = useSettings(user?.id);
  const appointmentsQuery = useAppointments();
  const clientsQuery = useClients();
  const servicesQuery = useServices();
  const blockedSlotsQuery = useBlockedSlots();

  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();

  const [values, setValues] = useState<AppointmentFormValues>(() => emptyAppointmentForm(defaultDate));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const settings = settingsQuery.data;
  const appointments = appointmentsQuery.data ?? [];
  const clients = clientsQuery.data ?? [];
  const services = servicesQuery.data ?? [];
  const activeServices = services.filter((s) => s.active);
  const blockedSlots = blockedSlotsQuery.data ?? [];

  const isEditing = Boolean(editAppointmentId);
  const saving = createMutation.isPending || updateMutation.isPending;

  // Load data when editing
  useEffect(() => {
    if (!open) return;

    if (editAppointmentId && appointments.length > 0) {
      const appointment = appointments.find((a) => a.id === editAppointmentId);
      if (appointment) {
        const client = clients.find((c) => c.id === appointment.client_id);
        const service = services.find((s) => s.id === appointment.service_id);
        setValues(
          mapAppointmentToFormValues({ ...appointment, client, service })
        );
        return;
      }
    }

    if (!editAppointmentId) {
      setValues(emptyAppointmentForm(defaultDate, activeServices[0]?.id));
    }
  }, [open, editAppointmentId, appointments.length, clients.length, services.length]);

  const endTime = useMemo(() => addMinutesToTime(values.startTime.slice(0, 5), Number(values.durationMinutes) || 0), [values.startTime, values.durationMinutes]);

  // Auto-fill duration & price on service change
  const handleServiceChange = (serviceId: string) => {
    const service = activeServices.find((s) => s.id === serviceId);
    setValues((current) => ({
      ...current,
      serviceId,
      durationMinutes: service ? String(service.duration_minutes) : current.durationMinutes,
      price: service ? String(service.price) : current.price
    }));
    if (submitAttempted) setErrors({});
  };

  const updateField = <K extends keyof AppointmentFormValues>(field: K, value: AppointmentFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (submitAttempted) {
      setErrors({});
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || !user || !settings) return;

    setSubmitAttempted(true);

    const validationContext = { settings, appointments, blockedSlots };
    const validationErrors = validateAppointmentForm(values, validationContext);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToast('Revisa los campos marcados en rojo.', 'error');
      return;
    }

    // Resolve clientId: existing or create new
    let clientId = values.clientId;

    try {
      if (!clientId) {
        const newClientName = values.newClientName.trim();
        const supabaseModule = await import('@/integrations/supabase/client');
        const { getSupabase } = supabaseModule;
        const { data, error } = await getSupabase()
          .from('clients')
          .insert({
            user_id: user.id,
            full_name: newClientName,
            phone: values.newClientPhone.trim() || null,
            instagram: values.newClientInstagram.trim() ? values.newClientInstagram.trim().replace(/^@/, '') : null,
            notes: null
          })
          .select('*')
          .single();

        if (error || !data) throw error ?? new Error('No se pudo crear la clienta.');
        clientId = data.id;
      }

      const payload = mapAppointmentFormToPayload(values, user.id, clientId);

      if (isEditing && editAppointmentId) {
        await updateMutation.mutateAsync({
          id: editAppointmentId,
          payload: {
            ...payload,
            id: editAppointmentId
          }
        });
        showToast('Cita actualizada correctamente.');
      } else {
        await createMutation.mutateAsync(payload);
        showToast('Cita agendada correctamente.');
      }

      onClose();
    } catch (error) {
      console.error('Error guardando cita:', error);
      showToast('No se pudo guardar la cita. Intenta de nuevo.', 'error');
    }
  };

  if (!settings) return null;

  return (
    <Modal isOpen={open} onClose={onClose} title={isEditing ? 'Editar cita' : 'Nueva cita'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Client */}
        {!isEditing && (
          <>
            <Select
              label="Clienta existente"
              value={values.clientId}
              onChange={(e) => updateField('clientId', e.target.value)}
              options={[
                { value: '', label: '— Crear nueva clienta —' },
                ...clients.map((client) => ({ value: client.id, label: client.full_name }))
              ]}
              error={errors.clientId}
            />

            {!values.clientId && (
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[var(--surface-soft)]">
                <Input
                  label="Nombre"
                  value={values.newClientName}
                  onChange={(e) => updateField('newClientName', e.target.value)}
                  placeholder="Ej. María"
                  error={errors.newClientName}
                  maxLength={80}
                  className="col-span-2"
                />
                <Input
                  label="Teléfono"
                  value={values.newClientPhone}
                  onChange={(e) => updateField('newClientPhone', e.target.value)}
                  placeholder="8888-8888"
                  inputMode="tel"
                  maxLength={20}
                />
                <Input
                  label="Instagram"
                  value={values.newClientInstagram}
                  onChange={(e) => updateField('newClientInstagram', e.target.value)}
                  placeholder="@usuario"
                  maxLength={30}
                />
              </div>
            )}
          </>
        )}

        {isEditing && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Clienta</p>
            <p className="text-base font-semibold text-[var(--text)]">
              {clients.find((c) => c.id === values.clientId)?.full_name ?? 'Sin nombre'}
            </p>
          </div>
        )}

        {/* Service */}
        <Select
          label="Servicio"
          value={values.serviceId}
          onChange={(e) => handleServiceChange(e.target.value)}
          options={[
            { value: '', label: '— Sin servicio definido —' },
            ...activeServices.map((service) => ({
              value: service.id,
              label: `${service.name} · ${service.duration_minutes} min · ${formatMoney(service.price, settings.currency)}`
            }))
          ]}
          error={errors.serviceId}
          disabled={isEditing && Boolean(values.serviceId)}
        />

        {/* Date / time / duration */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Fecha"
            type="date"
            value={values.appointmentDate}
            onChange={(e) => updateField('appointmentDate', e.target.value)}
            error={errors.appointmentDate}
          />
          <TimeSelect
            label="Hora inicio"
            stepMinutes={settings.slot_minutes}
            value={values.startTime.slice(0, 5)}
            onChange={(v) => updateField('startTime', v)}
            error={errors.startTime}
          />
          <Input
            label="Duración (min)"
            type="number"
            min="15"
            max="480"
            step="15"
            value={values.durationMinutes}
            onChange={(e) => updateField('durationMinutes', e.target.value.replace(/[^\d]/g, ''))}
            error={errors.durationMinutes}
          />
          <div className="flex flex-col justify-end pb-1">
            <span className="text-xs text-[var(--text-muted)] font-semibold">Termina aprox.</span>
            <span className="text-sm font-bold text-[var(--primary-dark)]">{formatTime12h(endTime)}</span>
          </div>
        </div>

        {/* Helper text */}
        <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-soft)] rounded-lg px-3 py-2">
          Jornada laboral: {formatTimeRange12h(settings.work_start, settings.work_end)} · Intervalos de {settings.slot_minutes} min.
        </p>

        {/* Price / deposit */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={`Precio (${settings.currency})`}
            type="number"
            min="0"
            value={values.price}
            onChange={(e) => updateField('price', e.target.value)}
            placeholder="0"
            error={errors.price}
          />
          <Input
            label={`Abono (${settings.currency})`}
            type="number"
            min="0"
            max={values.price || undefined}
            value={values.deposit}
            onChange={(e) => updateField('deposit', e.target.value)}
            placeholder="0"
            error={errors.deposit}
          />
        </div>

        {/* Status */}
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Estado cita"
            value={values.status}
            onChange={(e) => updateField('status', e.target.value as AppointmentStatus)}
            options={appointmentStatusOrder.map((status) => ({
              value: status,
              label: appointmentStatusLabels[status]
            }))}
          />
          <Select
            label="Estado pago"
            value={values.paymentStatus}
            onChange={(e) => updateField('paymentStatus', e.target.value as PaymentStatus)}
            options={paymentStatusOrder.map((status) => ({
              value: status,
              label: paymentStatusLabels[status]
            }))}
          />
        </div>

        {/* Notes */}
        <Textarea
          label="Notas (opcional)"
          value={values.notes}
          onChange={(e) => updateField('notes', e.target.value)}
          placeholder="Preferencias, colores, detalles..."
          maxLength={500}
          rows={3}
          error={errors.notes}
        />

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <Button variant="outline" onClick={onClose} type="button" disabled={saving} fullWidth>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={saving} fullWidth>
            {isEditing ? 'Guardar cambios' : 'Agendar cita'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};