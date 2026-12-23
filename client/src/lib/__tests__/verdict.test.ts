import { describe, it, expect, vi } from 'vitest';
import { normalizeVerdict, normalizeResult, isLowConfidence, VERDICTS } from '../verdict';

vi.mock('../lib/gemini', () => ({}));
vi.mock('../lib/jina', () => ({}));

describe('verdict normalization', () => {
  it('lists valid verdicts', () => {
    expect(VERDICTS).toEqual(['LEGIT', 'MISLEADING', 'UNVERIFIED', 'FALSE']);
  });

  it('normalizes known verdicts case-insensitively', () => {
    expect(normalizeVerdict('legit')).toBe('LEGIT');
    expect(normalizeVerdict('False')).toBe('FALSE');
    expect(normalizeVerdict('  MISLEADING ')).toBe('MISLEADING');
  });

  it('maps unknown verdicts to UNVERIFIED', () => {
    expect(normalizeVerdict('UNKNOWN')).toBe('UNVERIFIED');
    expect(normalizeVerdict(123)).toBe('UNVERIFIED');
    expect(normalizeVerdict('')).toBe('UNVERIFIED');
  });

  it('clamps confidence to 0-100', () => {
    expect(normalizeResult({ verdict: 'LEGIT', confidence: 150 }, 'gemini').confidence).toBe(100);
    expect(normalizeResult({ verdict: 'FALSE', confidence: -5 }, 'gemini').confidence).toBe(0);
    expect(normalizeResult({ verdict: 'UNVERIFIED' }, 'gemini').confidence).toBe(50);
  });

  it('filters invalid citations', () => {
    const out = normalizeResult(
      {
        verdict: 'LEGIT',
        confidence: 90,
        citations: [
          { title: 'A', url: 'https://example.com' },
          { title: 'B' },
          { url: 'not-a-url' },
          null,
        ],
      },
      'gemini',
    );
    expect(out.citations).toEqual([{ title: 'A', url: 'https://example.com' }]);
  });

  it('isLowConfidence threshold', () => {
    expect(isLowConfidence(50)).toBe(true);
    expect(isLowConfidence(60)).toBe(false);
    expect(isLowConfidence(59, 50)).toBe(false);
  });
});
