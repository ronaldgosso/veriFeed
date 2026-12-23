import { VercelRequest, VercelResponse } from '@vercel/node';
import Parser from 'rss-parser';

const parser = new Parser();

const DEFAULT_FEEDS = [
  { id: 'bbc-news', title: 'BBC News', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
  { id: 'cnn', title: 'CNN', url: 'http://rss.cnn.com/rss/cnn_topstories.rss' },
  { id: 'reuters', title: 'Reuters', url: 'https://www.reuters.com/rss/topNews' },
  { id: 'nytimes', title: 'The New York Times', url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml' },
  { id: 'the-guardian', title: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  { id: 'al-jazeera', title: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { id: 'techcrunch', title: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
];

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

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const results = await Promise.all(
      DEFAULT_FEEDS.map(async (feed) => {
        const feedData = await parser.parseURL(feed.url);
        const articles = (feedData.items ?? []).map((item) => ({
          id: makeId(item.link || '', item.title || ''),
          title: (item.title || '').trim() || 'Untitled',
          link: (item.link || '').trim(),
          pubDate: normalizeDate(item.isoDate || item.pubDate),
          source: feed.title,
          sourceUrl: feed.url,
        }));
        return {
          feedId: feed.id,
          feedTitle: feed.title,
          sourceUrl: feed.url,
          count: articles.length,
          articles,
          fetchedAt: new Date().toISOString(),
        };
      }),
    );

    const flatArticles = results.flatMap((r) => r.articles);
    const sources = results.map((r) => ({
      id: r.feedId,
      title: r.feedTitle,
      count: r.count,
    }));

    res.status(200).json({ articles: flatArticles, count: flatArticles.length, sources });
  } catch (err) {
    res.status(500).json({ error: String(err.message ?? err) });
  }
}
