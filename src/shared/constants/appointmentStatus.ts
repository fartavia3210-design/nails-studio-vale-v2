export const appointmentStatusLabels: Record<string, string> = {
  scheduled: 'Agendada',
  confirmed: 'Confirmada',
  completed: 'Realizada',
  canceled: 'Cancelada',
  no_show: 'No llegó'
};

export const appointmentStatusOrder: string[] = ['scheduled', 'confirmed', 'completed', 'canceled', 'no_show'];

export const activeStatuses: string[] = ['scheduled', 'confirmed'];