import { createStore, del as idbDel, get as idbGet, set as idbSet, clear as idbClear } from 'idb-keyval';
import type { Article, CacheEntry, FeedCache, ValidationResult } from '@/types';

const store = createStore('verifeed', 'cache');

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function nowMs(): number {
  return Date.now();
}

async function idbGetEntry<T>(key: string): Promise<CacheEntry<T> | undefined> {
  return idbGet<CacheEntry<T> | undefined>(key, store);
}

export function createFeedCache<T>(): FeedCache<T> {
  return {
    async get(key) {
      const entry = await idbGetEntry<T>(key);
      if (!entry) return null;
      if (nowMs() > entry.expiry) {
        await idbDel(key, store);
        return null;
      }
      return entry.value;
    },
    async set(key, value, ttlMs = DEFAULT_TTL_MS) {
      const entry: CacheEntry<T> = { value, expiry: nowMs() + ttlMs };
      await idbSet(key, entry, store);
    },
    async del(key) {
      await idbDel(key, store);
    },
    async clear() {
      await idbClear(store);
    },
  };
}

export const validationCache = createFeedCache<ValidationResult>();
export const feedCache = createFeedCache<Article[]>();
