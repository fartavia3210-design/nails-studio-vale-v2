import type { BusinessSettings, AppointmentStatus, PaymentStatus } from '@/shared/types/database';

export const defaultSettings: Omit<BusinessSettings, 'user_id' | 'created_at' | 'updated_at'> = {
  business_name: 'Nails Studio Vale',
  owner_name: 'Vale',
  currency: 'CRC',
  work_start: '08:00',
  work_end: '18:00',
  slot_minutes: 30
};

export type AppointmentFormValues = {
  id: string;
  clientId: string;
  newClientName: string;
  newClientPhone: string;
  newClientInstagram: string;
  serviceId: string;
  appointmentDate: string;
  startTime: string;
  durationMinutes: string;
  price: string;
  deposit: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  notes: string;
};

export const emptyAppointmentForm = (date?: string, serviceId?: string): AppointmentFormValues => ({
  id: '',
  clientId: '',
  newClientName: '',
  newClientPhone: '',
  newClientInstagram: '',
  serviceId: serviceId ?? '',
  appointmentDate: date ?? new Date().toISOString().slice(0, 10),
  startTime: '09:00',
  durationMinutes: '60',
  price: '',
  deposit: '',
  status: 'scheduled',
  paymentStatus: 'pending',
  notes: ''
});

export type ClientFormValues = {
  id: string;
  fullName: string;
  phone: string;
  instagram: string;
  notes: string;
};

export const emptyClientForm = (): ClientFormValues => ({
  id: '',
  fullName: '',
  phone: '',
  instagram: '',
  notes: ''
});

export type ServiceFormValues = {
  id: string;
  name: string;
  durationMinutes: string;
  price: string;
  color: string;
  active: boolean;
};

export const emptyServiceForm = (): ServiceFormValues => ({
  id: '',
  name: '',
  durationMinutes: '60',
  price: '',
  color: '#f08aa7',
  active: true
});

export type BlockFormValues = {
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
};

export const emptyBlockForm = (date?: string): BlockFormValues => ({
  date: date ?? new Date().toISOString().slice(0, 10),
  startTime: '12:00',
  endTime: '13:00',
  reason: ''
});