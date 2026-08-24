import { toMinutes } from './time';

export const todayISO = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDateLong = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-CR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(date);
};

export const formatDateShort = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-CR', {
    day: 'numeric',
    month: 'short'
  }).format(date);
};

export const formatWeekdayShort = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-CR', { weekday: 'short' }).format(date).replace('.', '');
};

export const sortByStartTime = <T extends { start_time: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => toMinutes(a.start_time) - toMinutes(b.start_time));

export const toLocalDate = (isoDate: string): Date => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const toISODate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDaysToDate = (isoDate: string, days: number): string => {
  const date = toLocalDate(isoDate);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const addMonthsToDate = (isoDate: string, months: number): string => {
  const date = toLocalDate(isoDate);
  date.setMonth(date.getMonth() + months);
  return toISODate(date);
};

export const getWeekStart = (isoDate: string): string => {
  const date = toLocalDate(isoDate);
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + mondayOffset);
  return toISODate(date);
};

export const getWeekDates = (isoDate: string): string[] => {
  const start = getWeekStart(isoDate);
  return Array.from({ length: 7 }, (_, i) => addDaysToDate(start, i));
};

export const getMonthCalendarDates = (isoDate: string): string[] => {
  const anchor = toLocalDate(isoDate);
  const firstDay = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const lastDay = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const firstDayIndex = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const totalDays = firstDayIndex + lastDay.getDate();
  const visibleCells = Math.ceil(totalDays / 7) * 7;
  const firstVisibleDate = new Date(firstDay);
  firstVisibleDate.setDate(firstDay.getDate() - firstDayIndex);

  return Array.from({ length: visibleCells }, (_, i) => {
    const date = new Date(firstVisibleDate);
    date.setDate(firstVisibleDate.getDate() + i);
    return toISODate(date);
  });
};

export const isSameMonth = (a: string, b: string): boolean => a.slice(0, 7) === b.slice(0, 7);

export const getDayNumber = (isoDate: string): string => String(toLocalDate(isoDate).getDate());

export const formatShortWeekDay = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-CR', { weekday: 'short' }).format(date).replace('.', '');
};

export const formatShortWeekDayUpper = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-CR', { weekday: 'short' }).format(date).replace('.', '').toUpperCase();
};

export const formatMonthTitle = (isoDate: string): string => {
  const date = toLocalDate(isoDate);
  return new Intl.DateTimeFormat('es-CR', { month: 'long', year: 'numeric' }).format(date);
};

export const formatWeekRange = (isoDate: string): string => {
  const week = getWeekDates(isoDate);
  const start = toLocalDate(week[0]);
  const end = toLocalDate(week[6]);
  const sameMonth = start.getMonth() === end.getMonth();
  const startText = new Intl.DateTimeFormat('es-CR', {
    day: 'numeric',
    month: sameMonth ? undefined : 'short'
  }).format(start);
  const endText = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short' }).format(end);
  return `${startText} - ${endText}`;
};