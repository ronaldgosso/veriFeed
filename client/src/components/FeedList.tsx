import { useFeed } from '@/hooks/useFeed';
import { SearchFilter } from './SearchFilter';
import { CachedIndicator } from './CachedIndicator';
import { FeedItem } from './FeedItem';

export function FeedList() {
  const { articles, loading, error, sources, sourceFilter, setSourceFilter, searchQuery, setSearchQuery, refresh, clearCache } = useFeed();

  const filtered = articles.filter((a) => {
    const matchSource = !sourceFilter || a.source === sourceFilter;
    const q = searchQuery.toLowerCase();
    const matchQuery = !q || a.title.toLowerCase().includes(q) || a.source.toLowerCase().includes(q);
    return matchSource && matchQuery;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="flex-1 min-w-0">
          <SearchFilter
            sources={sources}
            sourceFilter={sourceFilter}
            setSourceFilter={setSourceFilter}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border border-input bg-secondary px-4 py-2 text-sm font-medium ring-offset-transition hover:accent hover:accent-foreground disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? 'Loading…' : 'Refresh feeds'}
          </button>
          <button
            onClick={clearCache}
            className="text-xs underline underline-offset-4 hover:text-destructive text-muted-foreground"
          >
            Clear cache
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-3">
        {filtered.length === 0 && !loading && !error ? (
          <p className="text-muted-foreground text-sm">No articles match your filters.</p>
        ) : (
          filtered.map((article) => (
            <FeedItem key={article.id} article={article} />
          ))
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <CachedIndicator label="Validations cached locally (IndexedDB + 24h TTL)" />
        <span>{filtered.length} of {articles.length} articles shown</span>
      </div>
    </div>
  );
}
