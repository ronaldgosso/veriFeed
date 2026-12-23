const hits = new Map();

export function rateLimitChecker(key, limit, windowMs) {
  const now = Date.now();
  const record = hits.get(key) || [];
  const recent = record.filter((t) => now - t < windowMs);
  if (recent.length >= limit) return { allowed: false, remaining: 0, reset: recent[0] + windowMs };
  recent.push(now);
  hits.set(key, recent);
  return { allowed: true, remaining: Math.max(0, limit - recent.length), reset: now + windowMs };
}

export function clearRateLimit(key) {
  hits.delete(key);
}
