export type Article = {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  source: string;
  sourceUrl?: string;
};

export type FeedState = {
  articles: Article[];
  loading: boolean;
  error: string | null;
  sourceFilter: string;
  searchQuery: string;
};

export type Verdict = 'LEGIT' | 'MISLEADING' | 'UNVERIFIED' | 'FALSE';

export type ValidationResult = {
  articleId: string;
  verdict: Verdict;
  confidence: number;
  confidenceNote: string;
  citations: Array<{ title: string; url: string }>;
  searchSuggestions: string[];
  cached: boolean;
  provider: 'gemini' | 'jina' | 'cache';
  validatedAt: string;
  raw?: string;
};

export type CacheEntry<T> = {
  value: T;
  expiry: number;
};

export interface FeedCache<T> {
  get(key: string): Promise<T | null>;
  set(key: string, value: T, ttlMs?: number): Promise<void>;
  del(key: string): Promise<void>;
  clear(): Promise<void>;
}
