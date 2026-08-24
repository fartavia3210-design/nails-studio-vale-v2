import type { Database } from './database.types';

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'canceled' | 'no_show';
export type PaymentStatus = 'pending' | 'deposit_paid' | 'paid';

export type Appointment = Database['public']['Tables']['appointments']['Row'];
export type NewAppointmentPayload = Database['public']['Tables']['appointments']['Insert'];
export type UpdateAppointmentPayload = Database['public']['Tables']['appointments']['Update'];

export type Client = Database['public']['Tables']['clients']['Row'];
export type NewClientPayload = Database['public']['Tables']['clients']['Insert'];
export type UpdateClientPayload = Database['public']['Tables']['clients']['Update'];

export type Service = Database['public']['Tables']['services']['Row'];
export type NewServicePayload = Database['public']['Tables']['services']['Insert'];
export type UpdateServicePayload = Database['public']['Tables']['services']['Update'];

export type BlockedSlot = Database['public']['Tables']['blocked_slots']['Row'];
export type NewBlockedSlotPayload = Database['public']['Tables']['blocked_slots']['Insert'];
export type UpdateBlockedSlotPayload = Database['public']['Tables']['blocked_slots']['Update'];

export type BusinessSettings = Database['public']['Tables']['business_settings']['Row'];
export type NewBusinessSettingsPayload = Database['public']['Tables']['business_settings']['Insert'];
export type UpdateBusinessSettingsPayload = Database['public']['Tables']['business_settings']['Update'];

export type AppointmentWithDetails = Appointment & {
  client?: Client;
  service?: Service | null;
};

export type Toast = {
  type: 'success' | 'error' | 'info';
  message: string;
};

export type SettingsPayload = Omit<BusinessSettings, 'user_id' | 'created_at' | 'updated_at'>;