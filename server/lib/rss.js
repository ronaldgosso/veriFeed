import Parser from 'rss-parser';
import { rssCache } from './cache.js';

const parser = new Parser();

// Configurable list of major RSS feed URLs.
export const DEFAULT_FEEDS = [
  { id: 'bbc-news', title: 'BBC News', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
  { id: 'cnn', title: 'CNN', url: 'http://rss.cnn.com/rss/cnn_topstories.rss' },
  { id: 'reuters', title: 'Reuters', url: 'https://www.reuters.com/rss/topNews' },
  { id: 'nytimes', title: 'The New York Times', url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml' },
  { id: 'the-guardian', title: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  { id: 'al-jazeera', title: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { id: 'techcrunch', title: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
];

function normalizeDate(date) {
  if (!date) return new Date().toISOString();
  const d = new Date(date);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

export function makeId(link, title) {
  const base = (link || title || '').trim();
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    const char = base.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `rss_${Math.abs(hash)}`;
}

export async function parseFeed(feed) {
  const feedData = await parser.parseURL(feed.url);
  const items = (feedData.items ?? []).map((item) => ({
    id: makeId(item.link, item.title),
    title: (item.title || '').trim() || 'Untitled',
    link: (item.link || '').trim(),
    pubDate: normalizeDate(item.isoDate || item.pubDate),
    source: feed.title || feed.id,
    sourceUrl: feed.url,
  }));
  return {
    feedId: feed.id,
    feedTitle: feed.title,
    sourceUrl: feed.url,
    count: items.length,
    articles: items,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchFeeds(feeds = DEFAULT_FEEDS, opts = {}) {
  const { maxConcurrency = 3 } = opts;
  const results = [];
  const errors = [];

  for (let i = 0; i < feeds.length; i += maxConcurrency) {
    const batch = feeds.slice(i, i + maxConcurrency);
    await Promise.all(
      batch.map(async (feed) => {
        try {
          const cacheKey = `rss:${feed.id}`;
          const cached = await rssCache.get(cacheKey);
          if (cached) {
            results.push({ ...cached, fromCache: true });
            return;
          }
          const parsed = await parseFeed(feed);
          await rssCache.set(cacheKey, parsed);
          results.push({ ...parsed, fromCache: false });
        } catch (err) {
          errors.push({ feedId: feed.id, feedTitle: feed.title, error: String(err.message ?? err) });
        }
      }),
    );
  }

  results.sort((a, b) => (a.feedId < b.feedId ? -1 : a.feedId > b.feedId ? 1 : 0));
  return { results, errors };
}

export function normalizeArticles(results) {
  return results.flatMap((r) =>
    r.articles.map((a) => ({
      ...a,
      feedId: r.feedId,
      feedTitle: r.feedTitle,
      fromCache: r.fromCache,
    })),
  );
}
