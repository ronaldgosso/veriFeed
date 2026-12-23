export const VERDICTS = ['LEGIT', 'MISLEADING', 'UNVERIFIED', 'FALSE'];

export function normalizeVerdict(value) {
  if (typeof value !== 'string') return 'UNVERIFIED';
  const v = value.trim().toUpperCase();
  return VERDICTS.includes(v) ? v : 'UNVERIFIED';
}

export function normalizeResult(raw, provider) {
  const verdict = normalizeVerdict(raw.verdict);
  const confidence = Number.isFinite(Number(raw.confidence))
    ? Math.min(100, Math.max(0, Math.round(Number(raw.confidence))))
    : 50;
  const confidenceNote = typeof raw.confidenceNote === 'string' ? raw.confidenceNote : '';
  const citations = Array.isArray(raw.citations)
    ? raw.citations.filter((c) => c && typeof c.url === 'string').map((c) => ({ title: String(c.title ?? ''), url: String(c.url) }))
    : [];
  const searchSuggestions = Array.isArray(raw.searchSuggestions)
    ? raw.searchSuggestions.filter((s) => typeof s === 'string').map(String)
    : [];
  return {
    verdict,
    confidence,
    confidenceNote,
    citations,
    searchSuggestions,
    provider,
  };
}

export function isLowConfidence(confidence, threshold = 60) {
  return confidence < threshold;
}
