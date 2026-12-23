import { useState, useCallback, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Article } from '@/types';

interface FeedState {
  articles: Article[];
  loading: boolean;
  error: string | null;
  sources: string[];
  sourceFilter: string;
  searchQuery: string;
  cachedValidations: Record<string, boolean>;
}

export function useFeed(): FeedState & {
  setSourceFilter: (v: string) => void;
  setSearchQuery: (v: string) => void;
  refresh: () => Promise<void>;
  clearCache: () => Promise<void>;
} {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [cachedValidations, setCachedValidations] = useState<Record<string, boolean>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = (await api.rssFeeds()) as { articles?: unknown[] };
      const arts: Article[] = (data.articles ?? []).map((a) => (a as Article));
      setArticles(arts);
      const sources = Array.from(new Set(arts.map((a) => a.source))).sort();
      setSources(sources);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feeds');
    } finally {
      setLoading(false);
    }
  }, []);

  const [sources, setSources] = useState<string[]>([]);

  const clearCache = useCallback(async () => {
    setCachedValidations({});
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { articles, loading, error, sources, sourceFilter, setSourceFilter, searchQuery, setSearchQuery, refresh, clearCache, cachedValidations };
}
