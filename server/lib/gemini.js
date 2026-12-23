import { fetch as nodeFetch } from 'node-fetch';

const GEMINI_ENDPOINT = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function isJinaConfigured() {
  return Boolean(process.env.JINA_API_KEY);
}

const VERDICTS = new Set(['LEGIT', 'MISLEADING', 'UNVERIFIED', 'FALSE']);

function normalizeVerdict(value) {
  if (typeof value !== 'string') return 'UNVERIFIED';
  const v = value.trim().toUpperCase();
  return VERDICTS.has(v) ? v : 'UNVERIFIED';
}

function safeParseJson(text) {
  if (typeof text !== 'string') return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) return null;
  const slice = text.slice(start, end + 1);
  try {
    return JSON.parse(slice);
  } catch {
    return null;
  }
}

async function callGemini({ title, link, model }) {
  if (!isGeminiConfigured()) throw new Error('gemini_not_configured');
  const prompt = `You are a fact-checking assistant. Validate the news headline below using Google Search grounding. Return ONLY a JSON object with these fields: verdict (LEGIT|MISLEADING|UNVERIFIED|FALSE), confidence (0-100), confidenceNote (short string), citations (array of {title, url}), searchSuggestions (array of short query strings). Headline: "${title}". Link: ${link}. If search grounding is unavailable, mark UNVERIFIED and explain.`;
  const res = await nodeFetch(GEMINI_ENDPOINT(model), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 800 },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`gemini_${res.status}: ${text}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const parsed = safeParseJson(text);
  if (!parsed) throw new Error('gemini_invalid_json');
  return {
    verdict: normalizeVerdict(parsed.verdict),
    confidence: Number.isFinite(Number(parsed.confidence)) ? Math.round(Number(parsed.confidence)) : 50,
    confidenceNote: String(parsed.confidenceNote ?? ''),
    citations: Array.isArray(parsed.citations)
      ? parsed.citations.filter((c) => c && c.url).map((c) => ({ title: String(c.title ?? ''), url: String(c.url) }))
      : [],
    searchSuggestions: Array.isArray(parsed.searchSuggestions)
      ? parsed.searchSuggestions.filter((s) => typeof s === 'string').map(String)
      : [],
    provider: 'gemini',
    raw: text,
  };
}

async function callJina({ title, link }) {
  if (!isJinaConfigured()) throw new Error('jina_not_configured');
  // Jina AI grounding via reader: fetch the article page text for cross-check context.
  const target = encodeURIComponent(link);
  const res = await nodeFetch(`https://r.jina.ai/${target}`, {
    headers: { Authorization: `Bearer ${process.env.JINA_API_KEY}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`jina_${res.status}: ${text}`);
  }
  const body = await res.text();
  const snippet = body.slice(0, 2000);
  return {
    verdict: 'UNVERIFIED',
    confidence: 40,
    confidenceNote: 'Cross-checked via Jina AI reader; no verdict extracted.',
    citations: [{ title: 'Jina AI reader source', url: link }],
    searchSuggestions: [title],
    provider: 'jina',
    raw: snippet,
    _jinaText: snippet,
  };
}

export { callGemini, callJina, isGeminiConfigured, isJinaConfigured, normalizeVerdict, safeParseJson, VERDICTS };
