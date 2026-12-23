import { describe, it, expect } from 'vitest';
import { normalizeVerdict } from '../verdict';

describe('client verdict normalization', () => {
  it('maps known verdicts', () => {
    expect(normalizeVerdict('legit')).toBe('LEGIT');
    expect(normalizeVerdict('False')).toBe('FALSE');
  });
  it('maps unknown to UNVERIFIED', () => {
    expect(normalizeVerdict('garbage')).toBe('UNVERIFIED');
  });
});
