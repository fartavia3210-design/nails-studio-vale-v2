export const formatMoney = (amount: number, currency = 'CRC'): string => {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'CRC' ? 0 : 2
  }).format(safeAmount);
};

export const parseMoney = (input: string, defaultValue = 0): number => {
  const sanitized = input.replace(/[^\d.,]/g, '').replace(',', '.');
  const value = parseFloat(sanitized);
  return Number.isFinite(value) ? value : defaultValue;
};