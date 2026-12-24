import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/errors.js';
import { moneyToString, optionalText, requireInteger, requireText } from '../../src/validation.js';

describe('validation', () => {
  it('validates text and integer bounds', () => {
    expect(requireText(' Monstera ', 'name', 80)).toBe('Monstera');
    expect(requireInteger(25, 'stock', 0, 100)).toBe(25);
    expect(() => requireText('', 'name', 80)).toThrow(AppError);
    expect(() => requireText('x'.repeat(81), 'name', 80)).toThrow(AppError);
    expect(() => requireText(12, 'name', 80)).toThrow(AppError);
    expect(() => requireInteger(1.5, 'stock', 0, 100)).toThrow(AppError);
    expect(() => requireInteger(-1, 'stock', 0, 100)).toThrow(AppError);
  });

  it('handles optional text and formats cents safely', () => {
    expect(optionalText(undefined, 'description', 500)).toBeUndefined();
    expect(optionalText(null, 'description', 500)).toBeUndefined();
    expect(optionalText('', 'description', 500)).toBeUndefined();
    expect(optionalText('Sunny', 'description', 500)).toBe('Sunny');
    expect(moneyToString(1234)).toBe('$12.34');
    expect(moneyToString(5)).toBe('$0.05');
    expect(moneyToString(-1)).toBe('$0.00');
    expect(moneyToString(Number.NaN)).toBe('$0.00');
  });
});
