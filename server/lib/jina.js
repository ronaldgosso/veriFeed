import { fetch as nodeFetch } from 'node-fetch';

function isConfigured() {
  return Boolean(process.env.JINA_API_KEY);
}

async function callJina({ title, link }) {
  if (!isConfigured()) throw new Error('jina_not_configured');
  const target = encodeURIComponent(link);
  const res = await nodeFetch(`https://r.jina.ai/${target}`, {
    headers: { Authorization: `Bearer ${process.env.JINA_API_KEY}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`jina_${res.status}: ${text}`);
  }
  const body = await res.text();
  return {
    verdict: 'UNVERIFIED',
    confidence: 40,
    confidenceNote: 'Cross-checked via Jina AI reader; no machine verdict extracted.',
    citations: [{ title: 'Jina AI reader source', url: link }],
    searchSuggestions: [title],
    provider: 'jina',
    raw: body.slice(0, 2000),
    _jinaText: body,
  };
}

export { callJina, isConfigured as isJinaConfigured };
