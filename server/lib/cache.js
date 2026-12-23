import { createCache } from 'idb-keyval';

const store = createCache('verifeed-server', 'cache');

const DEFAULT_TTL_MS = Number(process.env.RSS_CACHE_TTL_MS ?? 900_000);

function nowMs() {
  return Date.now();
}

export const rssCache = {
  async get(key) {
    const entry = await store.get(key);
    if (!entry) return null;
    if (nowMs() > entry.expiry) {
      await store.del(key);
      return null;
    }
    return entry.value;
  },
  async set(key, value, ttlMs = DEFAULT_TTL_MS) {
    await store.set(key, { value, expiry: nowMs() + ttlMs });
  },
  async del(key) {
    await store.del(key);
  },
  async clear() {
    await store.clear();
  },
};
