/// <reference types="vite/client" />

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function request(input: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_BASE}${input}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('application/json')) return res.json();
  return await res.text();
}

export const api = {
  rssFeeds: () => request('/rss/feeds'),
  rssSource: (source: string) => request(`/rss/source?source=${encodeURIComponent(source)}`),
  validate: (body: { articleId: string; title: string; link: string }) =>
    request('/ai/validate', { method: 'POST', body: JSON.stringify(body) }),
  health: () => request('/health'),
};
