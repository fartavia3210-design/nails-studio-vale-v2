import { describe, expect, it } from 'vitest';
import {
  todayISO,
  formatDateLong,
  formatDateShort,
  formatWeekdayShort,
  sortByStartTime,
  addDaysToDate,
  addMonthsToDate,
  getWeekDates,
  getMonthCalendarDates,
  isSameMonth,
  getDayNumber,
  formatMonthTitle,
  formatWeekRange
} from '../date';

describe('date utilities (es-CR, America/Costa_Rica)', () => {
  it('todayISO returns YYYY-MM-DD format', () => {
    const today = todayISO();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('formatDateLong formats in Spanish Costa Rica', () => {
    const result = formatDateLong('2026-08-24');
    expect(result).toContain('lunes');
    expect(result).toContain('24');
    expect(result).toContain('agosto');
  });

  it('formatDateShort works', () => {
    expect(formatDateShort('2026-08-24')).toContain('24');
  });

  it('formatWeekdayShort returns abbreviated day (es-CR)', () => {
    const result = formatWeekdayShort('2026-08-24');
    expect(result).toMatch(/^(lun|mar|mi[eé]|jue|vie|s[aá]b|dom)/i);
  });

  it('sortByStartTime orders by time', () => {
    const items = [
      { start_time: '14:00', id: '1' },
      { start_time: '09:00', id: '2' },
      { start_time: '11:30', id: '3' }
    ];
    const sorted = sortByStartTime(items);
    expect(sorted.map(s => s.id)).toEqual(['2', '3', '1']);
  });

  it('addDaysToDate increments correctly', () => {
    expect(addDaysToDate('2026-08-24', 1)).toBe('2026-08-25');
    expect(addDaysToDate('2026-08-31', 1)).toBe('2026-09-01');
    expect(addDaysToDate('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('addMonthsToDate increments correctly', () => {
    expect(addMonthsToDate('2026-08-24', 1)).toBe('2026-09-24');
    expect(addMonthsToDate('2026-12-24', 1)).toBe('2027-01-24');
  });

  it('getWeekDates returns 7 days starting Monday', () => {
    const week = getWeekDates('2026-08-24'); // Monday
    expect(week.length).toBe(7);
    expect(week[0]).toBe('2026-08-24');
    expect(week[6]).toBe('2026-08-30');
  });

  it('getMonthCalendarDates returns full calendar grid', () => {
    const dates = getMonthCalendarDates('2026-08-24');
    expect(dates.length % 7).toBe(0);
    expect(dates.length).toBeGreaterThanOrEqual(28);
    expect(dates.length).toBeLessThanOrEqual(42);
  });

  it('isSameMonth compares YYYY-MM', () => {
    expect(isSameMonth('2026-08-15', '2026-08-24')).toBe(true);
    expect(isSameMonth('2026-08-01', '2026-09-01')).toBe(false);
  });

  it('getDayNumber extracts day', () => {
    expect(getDayNumber('2026-08-24')).toBe('24');
    expect(getDayNumber('2026-08-05')).toBe('5');
  });

  it('formatMonthTitle returns Spanish month + year', () => {
    expect(formatMonthTitle('2026-08-24')).toContain('agosto');
    expect(formatMonthTitle('2026-08-24')).toContain('2026');
  });

  it('formatWeekRange formats correctly', () => {
    const range = formatWeekRange('2026-08-24');
    expect(range).toContain('24');
    expect(range).toContain('30');
    expect(range).toContain('ago');
  });
});