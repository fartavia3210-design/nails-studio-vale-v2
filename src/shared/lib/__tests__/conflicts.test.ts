import { describe, expect, it } from 'vitest';
import { findScheduleConflict } from '../conflicts';
import type { Appointment, BlockedSlot } from '../../types/database';

const baseAppointment: Appointment = {
  id: 'appointment-1',
  user_id: 'user-1',
  client_id: 'client-1',
  service_id: null,
  appointment_date: '2026-06-21',
  start_time: '09:00',
  end_time: '10:00',
  status: 'scheduled',
  payment_status: 'pending',
  price: 0,
  deposit: 0,
  notes: null,
  created_at: '',
  updated_at: ''
};

const baseBlock: BlockedSlot = {
  id: 'block-1',
  user_id: 'user-1',
  block_date: '2026-06-21',
  start_time: '13:00',
  end_time: '14:00',
  reason: 'Almuerzo',
  created_at: ''
};

describe('schedule conflict detection', () => {
  it('does not block when an existing appointment ends at the new start time', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '10:00',
      endTime: '11:00',
      appointments: [baseAppointment],
      blockedSlots: []
    });

    expect(conflict).toBeNull();
  });

  it('does not block canceled appointments', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '09:30',
      endTime: '10:30',
      appointments: [{ ...baseAppointment, status: 'canceled' }],
      blockedSlots: []
    });

    expect(conflict).toBeNull();
  });

  it('does not block no_show appointments', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '09:30',
      endTime: '10:30',
      appointments: [{ ...baseAppointment, status: 'no_show' }],
      blockedSlots: []
    });

    expect(conflict).toBeNull();
  });

  it('detects appointment overlap', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '09:30',
      endTime: '10:30',
      appointments: [baseAppointment],
      blockedSlots: []
    });

    expect(conflict).toContain('Ya existe una cita');
  });

  it('detects appointment fully inside existing', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '09:15',
      endTime: '09:45',
      appointments: [baseAppointment],
      blockedSlots: []
    });

    expect(conflict).toContain('Ya existe una cita');
  });

  it('detects existing appointment inside new range', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '08:30',
      endTime: '10:30',
      appointments: [baseAppointment],
      blockedSlots: []
    });

    expect(conflict).toContain('Ya existe una cita');
  });

  it('detects blocked slot overlap', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '13:30',
      endTime: '14:30',
      appointments: [],
      blockedSlots: [baseBlock]
    });

    expect(conflict).toContain('Ese horario está bloqueado');
  });

  it('detects blocked slot fully inside new range', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '12:30',
      endTime: '14:30',
      appointments: [],
      blockedSlots: [baseBlock]
    });

    expect(conflict).toContain('Ese horario está bloqueado');
  });

  it('respects ignoreAppointmentId when editing', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-21',
      startTime: '09:30',
      endTime: '10:30',
      appointments: [baseAppointment],
      blockedSlots: [],
      ignoreAppointmentId: 'appointment-1'
    });

    expect(conflict).toBeNull();
  });

  it('returns null when no appointments or blocks on that date', () => {
    const conflict = findScheduleConflict({
      date: '2026-06-22',
      startTime: '09:00',
      endTime: '10:00',
      appointments: [baseAppointment],
      blockedSlots: [baseBlock]
    });

    expect(conflict).toBeNull();
  });
});