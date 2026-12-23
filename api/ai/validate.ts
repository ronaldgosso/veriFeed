import { VercelRequest, VercelResponse } from '@vercel/node';

const VERDICTS = new Set(['LEGIT', 'MISLEADING', 'UNVERIFIED', 'FALSE']);

function normalizeVerdict(value: unknown): string {
  if (typeof value !== 'string') return 'UNVERIFIED';
  const v = value.trim().toUpperCase();
  return VERDICTS.has(v) ? v : 'UNVERIFIED';
}

function safeParseJson(text: string): unknown {
  try {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1 || end < start) return null;
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

function isTavilyConfigured(): boolean {
  return Boolean(process.env.TAVILY_API_KEY);
}

async function callGemini(title: string, link: string, model: string) {
  if (!isGeminiConfigured()) throw new Error('gemini_not_configured');
  const prompt = `You are a fact-checking assistant. Validate the news headline below using Google Search grounding. Return ONLY a JSON object with fields: verdict (LEGIT|MISLEADING|UNVERIFIED|FALSE), confidence (0-100), confidenceNote (short string), citations (array of {title, url}), searchSuggestions (array of short query strings). Headline: "${title}". Link: ${link}. If search grounding is unavailable, mark UNVERIFIED and explain.`;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 800 },
      }),
    },
  );
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`gemini_${res.status}: ${text}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const parsed = safeParseJson(text);
  if (!parsed) throw new Error('gemini_invalid_json');
  const p = parsed as Record<string, unknown>;
  return {
    verdict: normalizeVerdict(p.verdict),
    confidence: Number.isFinite(Number(p.confidence)) ? Math.round(Number(p.confidence)) : 50,
    confidenceNote: typeof p.confidenceNote === 'string' ? p.confidenceNote : '',
    citations: Array.isArray(p.citations)
      ? p.citations.filter((c: unknown) => c && typeof c === 'object' && typeof (c as Record<string, unknown>).url === 'string').map((c) => {
        const o = c as Record<string, unknown>;
        return { title: typeof o.title === 'string' ? o.title : '', url: String(o.url) };
      })
      : [],
    searchSuggestions: Array.isArray(p.searchSuggestions)
      ? p.searchSuggestions.filter((s: unknown) => typeof s === 'string').map(String)
      : [],
    provider: 'gemini' as const,
    raw: text,
  };
}

async function callTavily(title: string, link: string) {
  if (!isTavilyConfigured()) throw new Error('tavily_not_configured');
  const query = `${title} ${link}`;
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query,
      search_depth: 'basic',
      max_results: 5,
      include_domains: [],
      exclude_domains: [],
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`tavily_${res.status}: ${text}`);
  }
  const data = await res.json();
  const results = Array.isArray(data.results) ? data.results : [];
  const citations = results
    .filter((r: unknown) => r && typeof r === 'object' && typeof (r as Record<string, unknown>).url === 'string')
    .map((r) => {
      const o = r as Record<string, unknown>;
      return { title: typeof o.title === 'string' ? o.title : '', url: String(o.url) };
    });
  return {
    verdict: 'UNVERIFIED' as const,
    confidence: 40,
    confidenceNote: 'Cross-checked via Tavily search; no machine verdict extracted.',
    citations,
    searchSuggestions: [title],
    provider: 'tavily' as const,
    raw: JSON.stringify(data).slice(0, 2000),
  };
}

function isLowConfidence(confidence: number, threshold = 60): boolean {
  return confidence < threshold;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const { articleId, title, link } = req.body ?? {};
  if (!articleId || !title || !link) {
    res.status(400).json({ error: 'articleId, title, and link are required' });
    return;
  }

  const deepCrossCheck = req.query.deep === 'true' || req.query.crosscheck === 'true';

  try {
    let primary: { verdict: string; confidence: number; confidenceNote: string; citations: Array<{ title: string; url: string }>; searchSuggestions: string[]; provider: 'gemini' | 'tavily'; raw: string } | null = null;
    let degraded = false;
    let usedFallback = false;

    if (process.env.GEMINI_API_KEY) {
      try {
        primary = await callGemini(title, link, process.env.GEMINI_MODEL ?? 'gemini-1.5-flash-latest');
      } catch {
        degraded = true;
        primary = null;
      }
    } else {
      degraded = true;
    }

    const needsCrossCheck = deepCrossCheck || !primary || isLowConfidence(primary.confidence);
    let secondary:
      | { verdict: string; confidence: number; confidenceNote: string; citations: Array<{ title: string; url: string }>; searchSuggestions: string[]; provider: 'gemini' | 'tavily'; raw: string }
      | null = null;

    if (needsCrossCheck && process.env.TAVILY_API_KEY) {
      try {
        secondary = await callTavily(title, link);
        usedFallback = true;
      } catch {
        secondary = null;
      }
    }

    const chosen =
      primary && !deepCrossCheck && !isLowConfidence(primary.confidence)
        ? primary
        : secondary ?? primary;

    if (!chosen) {
      res.status(200).json({
        articleId,
        verdict: 'UNVERIFIED',
        confidence: 0,
        confidenceNote: 'AI validation unavailable: no provider configured or all providers failed.',
        citations: [],
        searchSuggestions: [],
        provider: 'cache',
        cached: false,
        validatedAt: new Date().toISOString(),
        degraded,
      });
      return;
    }

    res.status(200).json({
      articleId,
      verdict: chosen.verdict,
      confidence: chosen.confidence,
      confidenceNote: chosen.confidenceNote,
      citations: chosen.citations,
      searchSuggestions: chosen.searchSuggestions,
      provider: chosen.provider,
      cached: false,
      validatedAt: new Date().toISOString(),
      degraded,
      usedFallback,
      raw: chosen.raw,
    });
  } catch (err) {
    res.status(500).json({ error: 'validation_failed', message: String(err.message ?? err) });
  }
}
