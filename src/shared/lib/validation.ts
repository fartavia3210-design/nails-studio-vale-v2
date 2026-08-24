export const hasMinimumLength = (value: string, minimum: number): boolean => value.trim().length >= minimum;

export const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidPhoneCR = (phone: string): boolean => /^[\d\s\-+()]{8,}$/.test(phone.trim());

export const sanitizeInstagram = (handle: string): string =>
  handle.trim().replace(/^@/, '').slice(0, 30);

export const sanitizeText = (text: string, maxLength = 500): string => text.trim().slice(0, maxLength);

export const isPositiveInteger = (value: string | number, min = 1, max = 9999): boolean => {
  const num = Number(value);
  return Number.isInteger(num) && num >= min && num <= max;
};

export const isValidDuration = (minutes: number): boolean => Number.isInteger(minutes) && minutes >= 15 && minutes <= 480;