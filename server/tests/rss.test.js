import { describe, it, expect, vi, beforeEach } from 'vitest';

const store = new Map();
vi.mock('idb-keyval', () => ({
  createCache: vi.fn(() => ({
    get: vi.fn((key) => store.get(key)),
    set: vi.fn((key, value) => {
      store.set(key, value);
    }),
    del: vi.fn((key) => {
      store.delete(key);
    }),
    clear: vi.fn(() => {
      store.clear();
    }),
  })),
}));

vi.mock('rss-parser', () => ({
  default: class Parser {
    async parseURL() {
      return { items: fakeItems };
    }
  },
}));

const fakeItems = [
  { title: 'Headline One', link: 'https://example.com/1', isoDate: '2026-01-01T00:00:00Z' },
  { title: 'Headline Two', link: 'https://example.com/2', pubDate: 'not-a-date' },
  { title: '', link: 'https://example.com/3' },
];

import { fetchFeeds, normalizeArticles, makeId } from '../lib/rss.js';

describe('RSS parser', () => {
  beforeEach(() => {
    store.clear();
  });

  it('normalizes articles with id, title, link, pubDate, source', async () => {
    const parsed = await fetchFeeds([{ id: 'test', title: 'Test Feed', url: 'https://example.com/feed.xml' }]);
    const result = parsed.results[0];
    expect(result.feedId).toBe('test');
    expect(result.articles).toHaveLength(3);
    const [a] = result.articles;
    expect(a.id).toBe(makeId('https://example.com/1', 'Headline One'));
    expect(a.title).toBe('Headline One');
    expect(a.link).toBe('https://example.com/1');
    expect(a.source).toBe('Test Feed');
    expect(a.pubDate).toBe('2026-01-01T00:00:00.000Z');
  });

  it('handles missing title and bad dates', async () => {
    const parsed = await fetchFeeds([{ id: 'test', title: 'Test Feed', url: 'https://example.com/feed.xml' }]);
    const [, b, c] = parsed.results[0].articles;
    expect(b.title).toBe('Headline Two');
    expect(b.pubDate).toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(c.title).toBe('Untitled');
  });

  it('normalizeArticles flattens across feeds', async () => {
    const parsed = await fetchFeeds([
      { id: 'a', title: 'Feed A', url: 'https://example.com/a.xml' },
      { id: 'b', title: 'Feed B', url: 'https://example.com/b.xml' },
    ]);
    const flat = normalizeArticles(parsed.results);
    expect(flat).toHaveLength(6);
    expect(flat.every((x) => x.feedId)).toBe(true);
  });
});
