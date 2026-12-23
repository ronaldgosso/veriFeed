import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createFeedCache } from '../cache';

vi.mock('idb-keyval', () => {
  const store = new Map<string, unknown>();
  return {
    createStore: vi.fn(() => vi.fn()),
    get: vi.fn((key: string) => store.get(key)),
    set: vi.fn((key: string, value: unknown) => {
      store.set(key, value);
    }),
    del: vi.fn((key: string) => {
      store.delete(key);
    }),
    clear: vi.fn(() => {
      store.clear();
    }),
  };
});

const realNow = Date.now;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z').getTime());
});

afterEach(() => {
  vi.useRealTimers();
  Date.now = realNow;
});

describe('createFeedCache TTL', () => {
  it('returns null for missing key', async () => {
    const cache = createFeedCache<string>();
    await expect(cache.get('missing')).resolves.toBeNull();
  });

  it('returns value within TTL', async () => {
    const cache = createFeedCache<string>();
    await cache.set('a', 'hello', 1000);
    await expect(cache.get('a')).resolves.toBe('hello');
  });

  it('returns null after TTL expiry', async () => {
    const cache = createFeedCache<string>();
    await cache.set('a', 'hello', 1000);
    vi.advanceTimersByTime(1001);
    await expect(cache.get('a')).resolves.toBeNull();
  });

  it('uses default TTL when not provided', async () => {
    const cache = createFeedCache<string>();
    await cache.set('a', 'hello');
    vi.advanceTimersByTime(24 * 60 * 60 * 1000 - 1);
    await expect(cache.get('a')).resolves.toBe('hello');
    vi.advanceTimersByTime(2);
    await expect(cache.get('a')).resolves.toBeNull();
  });

  it('removes entry on del', async () => {
    const cache = createFeedCache<string>();
    await cache.set('a', 'hello');
    await cache.del('a');
    await expect(cache.get('a')).resolves.toBeNull();
  });

  it('clears all entries on clear', async () => {
    const cache = createFeedCache<string>();
    await cache.set('a', 'hello');
    await cache.set('b', 'world');
    await cache.clear();
    await expect(cache.get('a')).resolves.toBeNull();
    await expect(cache.get('b')).resolves.toBeNull();
  });
});
