/// <reference types="vite/client" />

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

export const rssClient = {
  listFeeds: async (): Promise<unknown> => {
    const res = await fetch(`${API_BASE}/rss/feeds`);
    if (!res.ok) throw new Error(`RSS feeds failed (${res.status})`);
    return res.json();
  },
  getSource: async (source: string): Promise<unknown> => {
    const res = await fetch(`${API_BASE}/rss/source?source=${encodeURIComponent(source)}`);
    if (!res.ok) throw new Error(`RSS source failed (${res.status})`);
    return res.json();
  },
};

export const validateClient = {
  validate: async (body: { articleId: string; title: string; link: string }): Promise<unknown> => {
    const res = await fetch(`${API_BASE}/ai/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Validation failed (${res.status})`);
    return res.json();
  },
};
