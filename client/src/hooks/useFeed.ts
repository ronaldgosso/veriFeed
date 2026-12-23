import { useState, useCallback, useEffect } from 'react';
import { api } from '@/lib/api';
import { feedCache, validationCache } from '@/lib/cache';
import type { Article, ValidationResult } from '@/types';

interface FeedState {
  articles: Article[];
  loading: boolean;
  error: string | null;
  sources: string[];
  sourceFilter: string;
  searchQuery: string;
  cachedValidations: Record<string, ValidationResult>;
  lastUpdated: Date | null;
}

export function useFeed(): FeedState & {
  setSourceFilter: (v: string) => void;
  setSearchQuery: (v: string) => void;
  refresh: () => Promise<void>;
  clearCache: () => Promise<void>;
  markValidated: (articleId: string, result: ValidationResult) => void;
} {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [sourceFilter, setSourceFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [cachedValidations, setCachedValidations] = useState<Record<string, ValidationResult>>({});
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const hydrateCachedValidations = useCallback(async (arts: Article[]) => {
    const entries = await Promise.all(
      arts.map(async (a) => {
        try {
          const hit = await validationCache.get(a.id);
          return hit ? ([a.id, hit] as const) : null;
        } catch {
          return null;
        }
      }),
    );
    const map: Record<string, ValidationResult> = {};
    for (const entry of entries) {
      if (entry) map[entry[0]] = entry[1];
    }
    setCachedValidations(map);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = (await api.rssFeeds()) as { articles?: unknown[] };
      const arts: Article[] = (data.articles ?? []).map((a) => a as Article);
      setArticles(arts);
      setSources(Array.from(new Set(arts.map((a) => a.source))).sort());
      setLastUpdated(new Date());
      void hydrateCachedValidations(arts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feeds');
    } finally {
      setLoading(false);
    }
  }, [hydrateCachedValidations]);

  const markValidated = useCallback((articleId: string, result: ValidationResult) => {
    setCachedValidations((prev) => ({ ...prev, [articleId]: result }));
  }, []);

  const clearCache = useCallback(async () => {
    try {
      await Promise.all([validationCache.clear(), feedCache.clear()]);
    } catch {
      // ignore IndexedDB errors in restricted environments
    }
    setCachedValidations({});
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    articles,
    loading,
    error,
    sources,
    sourceFilter,
    setSourceFilter,
    searchQuery,
    setSearchQuery,
    refresh,
    clearCache,
    markValidated,
    cachedValidations,
    lastUpdated,
  };
}
