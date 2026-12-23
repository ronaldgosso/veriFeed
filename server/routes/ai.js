import express from 'express';
import { callGemini } from '../lib/gemini.js';
import { callJina, isJinaConfigured } from '../lib/jina.js';
import { deduplicate } from '../lib/dedup.js';
import { rateLimitChecker } from '../lib/rateLimit.js';
import { normalizeResult, isLowConfidence, VERDICTS } from '../lib/verdict.js';

const router = express.Router();

router.post('/validate', async (req, res) => {
  const { articleId, title, link } = req.body ?? {};
  if (!articleId || !title || !link) {
    res.status(400).json({ error: 'articleId, title, and link are required' });
    return;
  }

  const clientIp = req.ip ?? req.connection?.remoteAddress ?? 'unknown';
  const limit = rateLimitChecker(`validate:${clientIp}`, Number(process.env.RATE_LIMIT_MAX ?? 30), Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000));
  if (!limit.allowed) {
    res.status(429).json({ error: 'too_many_requests', reset: limit.reset });
    return;
  }

  const cacheKey = `val:${articleId}`;
  const crossCheck = req.query.deep === 'true' || req.query.crosscheck === 'true';

  try {
    const result = await deduplicate(cacheKey, async () => {
      let primary;
      let usedFallback = false;
      let degraded = false;

      if (process.env.GEMINI_API_KEY) {
        try {
          primary = await callGemini({ title, link, model: process.env.GEMINI_MODEL ?? 'gemini-1.5-flash-latest' });
        } catch (err) {
          degraded = true;
          primary = null;
        }
      } else {
        degraded = true;
      }

      const needsCrossCheck = crossCheck || !primary || isLowConfidence(primary.confidence);
      let secondary;
      if (needsCrossCheck && isJinaConfigured()) {
        try {
          secondary = await callJina({ title, link });
          usedFallback = true;
        } catch {
          secondary = null;
        }
      }

      const chosen = primary ?? secondary ?? null;
      if (!chosen) {
        return {
          articleId,
          verdict: 'UNVERIFIED',
          confidence: 0,
          confidenceNote: 'AI validation unavailable: no provider configured or all providers rate-limited/failed.',
          citations: [],
          searchSuggestions: [],
          provider: 'cache',
          cached: false,
          validatedAt: new Date().toISOString(),
          degraded,
        };
      }

      const final = primary && (!crossCheck && !isLowConfidence(primary.confidence)) ? primary : secondary ?? primary;
      return {
        articleId,
        ...normalizeResult(final, final.provider),
        cached: false,
        validatedAt: new Date().toISOString(),
        degraded,
        usedFallback,
        raw: final.raw,
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'validation_failed', message: String(err.message ?? err) });
  }
});

router.get('/verdicts', (_req, res) => {
  res.json({ verdicts: VERDICTS });
});

export default router;
