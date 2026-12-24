import { AppError } from './errors.js';

export function requireText(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string') throw new AppError('VALIDATION', `${field} is required`);
  const text = value.trim();
  if (!text) throw new AppError('VALIDATION', `${field} is required`);
  if (text.length > max)
    throw new AppError('VALIDATION', `${field} must be at most ${max} characters`);
  return text;
}

export function optionalText(value: unknown, field: string, max: number): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return requireText(value, field, max);
}

export function requireInteger(value: unknown, field: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new AppError('VALIDATION', `${field} must be a safe integer`);
  }
  if (value < min || value > max) {
    throw new AppError('VALIDATION', `${field} must be between ${min} and ${max}`);
  }
  return value;
}

export function moneyToString(cents: number): string {
  if (!Number.isSafeInteger(cents) || cents < 0) return '$0.00';
  return `$${Math.trunc(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}
