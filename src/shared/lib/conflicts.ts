import type { Appointment, BlockedSlot } from '../types/database';
import { formatTimeRange12h } from './time';
import { toMinutes, addMinutesToTime } from './time';

const overlaps = (startA: string, endA: string, startB: string, endB: string): boolean =>
  toMinutes(startA) < toMinutes(endB) && toMinutes(endA) > toMinutes(startB);

export type ConflictInput = {
  date: string;
  startTime: string;
  endTime: string;
  appointments: Appointment[];
  blockedSlots: BlockedSlot[];
  ignoreAppointmentId?: string;
};

export const findScheduleConflict = ({
  date,
  startTime,
  endTime,
  appointments,
  blockedSlots,
  ignoreAppointmentId
}: ConflictInput): string | null => {
  const busyAppointment = appointments.find((appointment) => {
    const sameDate = appointment.appointment_date === date;
    const sameAppointment = appointment.id === ignoreAppointmentId;
    const active = !['canceled', 'no_show'].includes(appointment.status);
    return sameDate && !sameAppointment && active && overlaps(startTime, endTime, appointment.start_time, appointment.end_time);
  });

  if (busyAppointment) {
    return `Ya existe una cita de ${formatTimeRange12h(busyAppointment.start_time, busyAppointment.end_time)}.`;
  }

  const busyBlock = blockedSlots.find((slot) =>
    slot.block_date === date && overlaps(startTime, endTime, slot.start_time, slot.end_time)
  );

  if (busyBlock) {
    return `Ese horario está bloqueado${busyBlock.reason ? ` por: ${busyBlock.reason}` : ''}.`;
  }

  return null;
};

export const findServiceConflict = (
  appointments: Appointment[],
  date: string,
  startTime: string,
  durationMinutes: number,
  ignoreAppointmentId?: string
): string | null => {
  const endTime = addMinutesToTime(startTime, durationMinutes);
  return findScheduleConflict({
    date,
    startTime,
    endTime,
    appointments,
    blockedSlots: [],
    ignoreAppointmentId
  });
};