import { VercelRequest, VercelResponse } from '@vercel/node';
import Parser from 'rss-parser';

const parser = new Parser();

const DEFAULT_FEEDS: Record<string, { id: string; title: string; url: string }> = {
  'bbc-news': { id: 'bbc-news', title: 'BBC News', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
  cnn: { id: 'cnn', title: 'CNN', url: 'http://rss.cnn.com/rss/cnn_topstories.rss' },
  reuters: { id: 'reuters', title: 'Reuters', url: 'https://www.reuters.com/rss/topNews' },
  nytimes: { id: 'nytimes', title: 'The New York Times', url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml' },
  'the-guardian': { id: 'the-guardian', title: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  'al-jazeera': { id: 'al-jazeera', title: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  techcrunch: { id: 'techcrunch', title: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
};

function makeId(link: string, title: string): string {
  const base = (link || title || '').trim();
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    const char = base.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `rss_${Math.abs(hash)}`;
}

function normalizeDate(date: string | undefined): string {
  if (!date) return new Date().toISOString();
  const d = new Date(date);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const source = typeof req.query.source === 'string' ? req.query.source : undefined;
  if (!source) {
    res.status(400).json({ error: 'source query parameter is required' });
    return;
  }

  const feed = DEFAULT_FEEDS[source];
  if (!feed) {
    res.status(404).json({ error: 'unknown source' });
    return;
  }

  try {
    const feedData = await parser.parseURL(feed.url);
    const articles = (feedData.items ?? []).map((item) => ({
      id: makeId(item.link || '', item.title || ''),
      title: (item.title || '').trim() || 'Untitled',
      link: (item.link || '').trim(),
      pubDate: normalizeDate(item.isoDate || item.pubDate),
      source: feed.title,
      sourceUrl: feed.url,
    }));

    res.status(200).json({
      feed: {
        feedId: feed.id,
        feedTitle: feed.title,
        sourceUrl: feed.url,
        count: articles.length,
        articles,
        fetchedAt: new Date().toISOString(),
      },
      articles,
      count: articles.length,
    });
  } catch (err) {
    res.status(500).json({ error: String(err.message ?? err) });
  }
}
