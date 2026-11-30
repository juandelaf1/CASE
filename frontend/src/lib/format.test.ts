import { describe, it, expect } from 'vitest';
import { formatNumber } from './format';
describe('formatNumber', () => {
  it('formats numbers by locale', () => {
    expect(formatNumber(1234.5, 'en')).toMatch(/1,234/);
  });
  it('returns dash for invalid', () => {
    expect(formatNumber(undefined, 'es')).toBe('—');
  });
});
