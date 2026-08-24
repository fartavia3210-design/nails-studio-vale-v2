const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const cleanTime = (time: string): string => time.slice(0, 5);

export const toMinutes = (time: string): number => {
  const normalized = cleanTime(time);
  const [hours, minutes] = normalized.split(':').map(Number);
  return hours * 60 + minutes;
};

export const fromMinutes = (value: number): string => {
  const normalized = Math.max(0, Math.min(value, 24 * 60 - 1));
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export const addMinutesToTime = (time: string, minutes: number): string =>
  fromMinutes(toMinutes(time) + minutes);

export const formatTime12h = (time: string | null | undefined): string => {
  if (!time) return '';
  const normalized = cleanTime(time);
  if (!TIME_PATTERN.test(normalized)) return time;

  const [hourText, minuteText] = normalized.split(':');
  const hour = Number(hourText);
  const period = hour >= 12 ? 'p. m.' : 'a. m.';
  const normalizedHour = hour % 12 || 12;

  return `${normalizedHour}:${minuteText} ${period}`;
};

export const formatTimeRange12h = (startTime: string, endTime: string): string =>
  `${formatTime12h(startTime)} - ${formatTime12h(endTime)}`;

export const generateTimeOptions = (stepMinutes = 15): Array<{ value: string; label: string }> => {
  const safeStep = stepMinutes > 0 ? stepMinutes : 15;
  const options: Array<{ value: string; label: string }> = [];

  for (let minutes = 0; minutes < 24 * 60; minutes += safeStep) {
    const value = fromMinutes(minutes);
    options.push({ value, label: formatTime12h(value) });
  }

  return options;
};

export const isWithinWorkHours = (
  startTime: string,
  endTime: string,
  workStart: string,
  workEnd: string
): boolean => {
  const start = toMinutes(cleanTime(startTime));
  const end = toMinutes(cleanTime(endTime));
  const workStartMin = toMinutes(cleanTime(workStart));
  const workEndMin = toMinutes(cleanTime(workEnd));
  return start >= workStartMin && end <= workEndMin;
};

export const isEndTimeAfterStartTime = (startTime: string, endTime: string): boolean =>
  toMinutes(cleanTime(startTime)) < toMinutes(cleanTime(endTime));