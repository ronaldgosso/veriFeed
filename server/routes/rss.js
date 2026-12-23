import express from 'express';
import { fetchFeeds, normalizeArticles, DEFAULT_FEEDS } from '../lib/rss.js';

const router = express.Router();

router.get('/feeds', async (_req, res) => {
  const { results, errors } = await fetchFeeds(DEFAULT_FEEDS);
  const articles = normalizeArticles(results);
  res.json({ articles, count: articles.length, sources: results.map((r) => ({ id: r.feedId, title: r.feedTitle, count: r.count, fromCache: r.fromCache })), errors });
});

router.get('/source', async (req, res) => {
  const source = req.query.source;
  if (!source || typeof source !== 'string') {
    res.status(400).json({ error: 'source query parameter is required' });
    return;
  }
  const feed = DEFAULT_FEEDS.find((f) => f.id === source || f.title === source);
  if (!feed) {
    res.status(404).json({ error: 'unknown source' });
    return;
  }
  const parsed = await fetchFeeds([feed]);
  const articles = normalizeArticles(parsed.results);
  res.json({ feed: parsed.results[0], articles, count: articles.length, errors: parsed.errors });
});

export default router;
