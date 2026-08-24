import type { AppointmentFormValues } from '@/shared/constants/defaultValues';
import { findScheduleConflict } from '@/shared/lib/conflicts';
import { isWithinWorkHours, isEndTimeAfterStartTime, addMinutesToTime, cleanTime } from '@/shared/lib/time';
import type { Appointment, BlockedSlot, BusinessSettings } from '@/shared/types/database';

export interface AppointmentValidationContext {
  settings: BusinessSettings;
  appointments: Appointment[];
  blockedSlots: BlockedSlot[];
}

export const validateAppointmentForm = (
  values: AppointmentFormValues,
  context: AppointmentValidationContext
): Record<string, string> => {
  const errors: Record<string, string> = {};
  const { settings, appointments, blockedSlots } = context;

  const hasExistingClient = Boolean(values.clientId);
  const hasNewClientName = values.newClientName.trim().length >= 2;
  if (!hasExistingClient && !hasNewClientName) {
    errors.clientId = 'Selecciona una clienta o escribe el nombre de la nueva.';
  }

  if (!values.serviceId) {
    errors.serviceId = 'El servicio es obligatorio.';
  }

  if (!values.appointmentDate) {
    errors.appointmentDate = 'La fecha es obligatoria.';
  }

  const durationMinutes = Number(values.durationMinutes);
  if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
    errors.durationMinutes = 'La duración debe ser entre 15 y 480 minutos (en múltiplos de 15).';
  }

  const price = Number(values.price);
  if (!Number.isFinite(price) || price < 0) {
    errors.price = 'El precio no puede ser negativo.';
  }
  if (price > 10_000_000) {
    errors.price = 'El precio parece demasiado alto. Verifica el valor.';
  }

  const deposit = Number(values.deposit);
  if (!Number.isFinite(deposit) || deposit < 0) {
    errors.deposit = 'El abono no puede ser negativo.';
  }
  if (deposit > price) {
    errors.deposit = 'El abono no puede superar el precio total.';
  }

  if (values.notes.length > 500) {
    errors.notes = 'Las notas no pueden exceder 500 caracteres.';
  }

  const startTime = cleanTime(values.startTime);
  if (!startTime || !/^\d{2}:\d{2}$/.test(startTime)) {
    errors.startTime = 'Selecciona una hora válida.';
  } else {
    const endTime = addMinutesToTime(startTime, durationMinutes);
    if (!isEndTimeAfterStartTime(startTime, endTime)) {
      errors.startTime = 'La hora final debe ser mayor a la inicial.';
    } else if (
      !isWithinWorkHours(startTime, endTime, settings.work_start, settings.work_end)
    ) {
      errors.startTime = `Ese horario está fuera de tu jornada (${settings.work_start} - ${settings.work_end}).`;
    } else {
      const conflict = findScheduleConflict({
        date: values.appointmentDate,
        startTime,
        endTime,
        appointments,
        blockedSlots,
        ignoreAppointmentId: values.id || undefined
      });
      if (conflict) {
        errors.startTime = conflict;
      }
    }
  }

  return errors;
};