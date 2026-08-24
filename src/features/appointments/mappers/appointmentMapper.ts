import type { AppointmentFormValues } from '@/shared/constants/defaultValues';
import { addMinutesToTime, toMinutes, cleanTime } from '@/shared/lib/time';
import type {
  NewAppointmentPayload,
  AppointmentWithDetails,
  AppointmentStatus,
  PaymentStatus
} from '@/shared/types/database';

export const mapAppointmentFormToPayload = (
  values: AppointmentFormValues,
  userId: string,
  clientId: string
): NewAppointmentPayload => {
  const startTime = values.startTime.slice(0, 5);
  const endTime = addMinutesToTime(startTime, Number(values.durationMinutes));

  return {
    user_id: userId,
    client_id: clientId,
    service_id: values.serviceId || null,
    appointment_date: values.appointmentDate,
    start_time: startTime,
    end_time: endTime,
    status: values.status,
    payment_status: values.paymentStatus,
    price: Number(values.price) || 0,
    deposit: Number(values.deposit) || 0,
    notes: values.notes.trim() || null
  };
};

export const mapAppointmentToFormValues = (
  appointment: AppointmentWithDetails
): AppointmentFormValues => {
  const durationMinutes =
    Math.max(15, toMinutes(appointment.end_time) - toMinutes(appointment.start_time));

  return {
    id: appointment.id,
    clientId: appointment.client_id,
    newClientName: '',
    newClientPhone: '',
    newClientInstagram: '',
    serviceId: appointment.service_id ?? '',
    appointmentDate: appointment.appointment_date,
    startTime: cleanTime(appointment.start_time),
    durationMinutes: String(durationMinutes),
    price: String(appointment.price ?? ''),
    deposit: String(appointment.deposit ?? ''),
    status: appointment.status as AppointmentStatus,
    paymentStatus: appointment.payment_status as PaymentStatus,
    notes: appointment.notes ?? ''
  };
};