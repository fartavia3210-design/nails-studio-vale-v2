import { describe, expect, it } from 'vitest';
import {
  cleanTime,
  toMinutes,
  fromMinutes,
  addMinutesToTime,
  formatTime12h,
  formatTimeRange12h,
  generateTimeOptions,
  isWithinWorkHours,
  isEndTimeAfterStartTime
} from '../time';

describe('time utilities (es-CR 12h display, 24h internal)', () => {
  it.each([
    ['00:00', '12:00 a. m.'],
    ['08:00', '8:00 a. m.'],
    ['09:30', '9:30 a. m.'],
    ['12:00', '12:00 p. m.'],
    ['13:30', '1:30 p. m.'],
    ['19:00', '7:00 p. m.'],
    ['23:59', '11:59 p. m.']
  ])('formats %s as %s', (input, expected) => {
    expect(formatTime12h(input)).toBe(expected);
  });

  it('handles invalid time input gracefully', () => {
    expect(formatTime12h('')).toBe('');
    expect(formatTime12h(null)).toBe('');
    expect(formatTime12h(undefined)).toBe('');
    expect(formatTime12h('invalid')).toBe('invalid');
  });

  it('cleans time strings with seconds', () => {
    expect(cleanTime('09:30:00')).toBe('09:30');
    expect(cleanTime('14:00')).toBe('14:00');
  });

  it('converts to/from minutes accurately', () => {
    expect(toMinutes('00:00')).toBe(0);
    expect(toMinutes('08:30')).toBe(510);
    expect(toMinutes('23:59')).toBe(1439);
    expect(fromMinutes(510)).toBe('08:30');
    expect(fromMinutes(0)).toBe('00:00');
    expect(fromMinutes(1439)).toBe('23:59');
  });

  it('clamps fromMinutes to valid 24h range', () => {
    expect(fromMinutes(-50)).toBe('00:00');
    expect(fromMinutes(5000)).toBe('23:59');
  });

  it('adds minutes to time correctly', () => {
    expect(addMinutesToTime('09:00', 60)).toBe('10:00');
    expect(addMinutesToTime('09:45', 45)).toBe('10:30');
    expect(addMinutesToTime('23:00', 90)).toBe('23:59'); // clamped
  });

  it('formats time range', () => {
    expect(formatTimeRange12h('09:00', '10:30')).toBe('9:00 a. m. - 10:30 a. m.');
  });

  it('validates work hours inclusion', () => {
    expect(isWithinWorkHours('08:00', '10:00', '08:00', '18:00')).toBe(true);
    expect(isWithinWorkHours('17:00', '18:00', '08:00', '18:00')).toBe(true);
    expect(isWithinWorkHours('07:30', '09:00', '08:00', '18:00')).toBe(false);
    expect(isWithinWorkHours('17:00', '18:30', '08:00', '18:00')).toBe(false);
  });

  it('validates start < end order', () => {
    expect(isEndTimeAfterStartTime('09:00', '10:00')).toBe(true);
    expect(isEndTimeAfterStartTime('10:00', '09:00')).toBe(false);
    expect(isEndTimeAfterStartTime('09:00', '09:00')).toBe(false);
  });

  it('generates correct time options array with custom step', () => {
    const options30 = generateTimeOptions(30);
    expect(options30.length).toBe(48);
    expect(options30[0]).toEqual({ value: '00:00', label: '12:00 a. m.' });
    expect(options30[1]).toEqual({ value: '00:30', label: '12:30 a. m.' });
    expect(options30[options30.length - 1]).toEqual({ value: '23:30', label: '11:30 p. m.' });
  });
});
