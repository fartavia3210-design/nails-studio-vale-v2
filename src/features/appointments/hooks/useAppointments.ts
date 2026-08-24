import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listAppointments, saveAppointment, updateAppointmentStatus, deleteAppointment } from '../services/appointmentService';
import type { Appointment, NewAppointmentPayload, UpdateAppointmentPayload, AppointmentStatus, PaymentStatus } from '@/shared/types/database';

export const appointmentsKeys = {
  all: ['appointments'] as const,
  byDate: (date: string) => ['appointments', 'date', date] as const
};

export const useAppointments = () =>
  useQuery({
    queryKey: appointmentsKeys.all,
    queryFn: listAppointments
  });

export const useCreateAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NewAppointmentPayload) => saveAppointment(null, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: appointmentsKeys.all });
    }
  });
};

export const useUpdateAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAppointmentPayload }) =>
      saveAppointment(id, { ...payload, appointment_date: payload.appointment_date ?? '', start_time: payload.start_time ?? '', end_time: payload.end_time ?? '', client_id: payload.client_id ?? '' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: appointmentsKeys.all });
    }
  });
};

export const useUpdateAppointmentStatus = () => {
  const qc = useQueryClient();
  return useMutation<Appointment, Error, { id: string; status: AppointmentStatus; payment_status?: PaymentStatus }>({
    mutationFn: ({ id, status, payment_status }) => updateAppointmentStatus(id, status, payment_status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: appointmentsKeys.all });
    }
  });
};

export const useDeleteAppointment = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, string>({
    mutationFn: deleteAppointment,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: appointmentsKeys.all });
    }
  });
};