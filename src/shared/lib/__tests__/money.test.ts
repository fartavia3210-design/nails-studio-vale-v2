import { describe, expect, it } from 'vitest';
import { formatMoney, parseMoney } from '../money';

describe('money utilities (CRC)', () => {
  it('formats CRC with zero decimals', () => {
    expect(formatMoney(12000, 'CRC')).toMatch(/₡\s*12\s*000/);
    expect(formatMoney(0, 'CRC')).toMatch(/₡\s*0/);
    expect(formatMoney(15000.5, 'CRC')).toMatch(/₡\s*15\s*001/);
  });

  it('formats USD with two decimals', () => {
    expect(formatMoney(12.5, 'USD')).toMatch(/12[,.]50/);
    expect(formatMoney(0, 'USD')).toMatch(/0[,.]00/);
  });

  it('handles NaN/infinity gracefully', () => {
    expect(formatMoney(NaN)).toBe('₡0');
    expect(formatMoney(Infinity)).toBe('₡0');
  });

  it('parses money strings', () => {
    expect(parseMoney('12000')).toBe(12000);
    expect(parseMoney('12000.50')).toBe(12000.5);
    expect(parseMoney('abc')).toBe(0);
  });
});