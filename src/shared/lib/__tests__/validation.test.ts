import { describe, expect, it } from 'vitest';
import {
  hasMinimumLength,
  isValidEmail,
  isValidPhoneCR,
  sanitizeInstagram,
  sanitizeText,
  isPositiveInteger,
  isValidDuration
} from '../validation';

describe('validation utilities', () => {
  it('hasMinimumLength checks trimmed length', () => {
    expect(hasMinimumLength('  ana  ', 2)).toBe(true);
    expect(hasMinimumLength('a', 2)).toBe(false);
    expect(hasMinimumLength('', 2)).toBe(false);
    expect(hasMinimumLength('   ', 2)).toBe(false);
  });

  it('isValidEmail validates format', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
    expect(isValidEmail('ana@nails.cr')).toBe(true);
    expect(isValidEmail('no-email')).toBe(false);
    expect(isValidEmail('@missing-local.com')).toBe(false);
    expect(isValidEmail('missing@domain')).toBe(false);
  });

  it('isValidPhoneCR accepts Costa Rica formats', () => {
    expect(isValidPhoneCR('88888888')).toBe(true);
    expect(isValidPhoneCR('+506 8888 8888')).toBe(true);
    expect(isValidPhoneCR('8888-8888')).toBe(true);
    expect(isValidPhoneCR('123')).toBe(false);
    expect(isValidPhoneCR('abc')).toBe(false);
  });

  it('sanitizeInstagram removes @ and limits length', () => {
    expect(sanitizeInstagram('@anavale')).toBe('anavale');
    expect(sanitizeInstagram('anavale')).toBe('anavale');
    expect(sanitizeInstagram('@')).toBe('');
    expect(sanitizeInstagram('a'.repeat(40))).toHaveLength(30);
  });

  it('sanitizeText trims and limits', () => {
    expect(sanitizeText('  hola  ')).toBe('hola');
    expect(sanitizeText('a'.repeat(600))).toHaveLength(500);
  });

  it('isPositiveInteger validates range', () => {
    expect(isPositiveInteger('10')).toBe(true);
    expect(isPositiveInteger(5)).toBe(true);
    expect(isPositiveInteger('0')).toBe(false);
    expect(isPositiveInteger('-5')).toBe(false);
    expect(isPositiveInteger('10000')).toBe(false);
    expect(isPositiveInteger('10.5')).toBe(false);
    expect(isPositiveInteger('abc')).toBe(false);
  });

  it('isValidDuration checks 15-480 range', () => {
    expect(isValidDuration(15)).toBe(true);
    expect(isValidDuration(60)).toBe(true);
    expect(isValidDuration(480)).toBe(true);
    expect(isValidDuration(14)).toBe(false);
    expect(isValidDuration(481)).toBe(false);
    expect(isValidDuration(30.5)).toBe(false);
  });
});