export const VERDICTS = ['LEGIT', 'MISLEADING', 'UNVERIFIED', 'FALSE'] as const;

export type Verdict = (typeof VERDICTS)[number];

export function normalizeVerdict(value: unknown): Verdict {
  if (typeof value !== 'string') return 'UNVERIFIED';
  const v = value.trim().toUpperCase();
  return VERDICTS.includes(v as Verdict) ? (v as Verdict) : 'UNVERIFIED';
}

export function clampConfidence(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 50;
  return Math.min(100, Math.max(0, Math.round(n)));
}

export function normalizeResult(raw: unknown, provider: string) {
  const r = raw as Record<string, unknown>;
  const verdict = normalizeVerdict(r.verdict);
  const confidence = clampConfidence(r.confidence);
  const confidenceNote = typeof r.confidenceNote === 'string' ? r.confidenceNote : '';
  const citations = Array.isArray(r.citations)
    ? r.citations.filter((c) => c && typeof c === 'object' && typeof (c as Record<string, unknown>).url === 'string' && isValidUrl(String((c as Record<string, unknown>).url))).map((c) => {
      const o = c as Record<string, unknown>;
      return { title: typeof o.title === 'string' ? o.title : '', url: String(o.url) };
    })
    : [];
  const searchSuggestions = Array.isArray(r.searchSuggestions)
    ? r.searchSuggestions.filter((s) => typeof s === 'string').map(String)
    : [];
  return { verdict, confidence, confidenceNote, citations, searchSuggestions, provider };
}

export function isLowConfidence(confidence: number, threshold = 60): boolean {
  return confidence < threshold;
}

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}
