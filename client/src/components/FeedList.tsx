import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Trash2, Check, AlertCircle, SearchX } from 'lucide-react';
import { useFeed } from '@/hooks/useFeed';
import { useValidation } from '@/hooks/useValidation';
import type { Article } from '@/types';
import { SearchFilter } from './SearchFilter';
import { CachedIndicator } from './CachedIndicator';
import { FeedItem } from './FeedItem';
import { VerdictDrawer } from './VerdictDrawer';

function FeedSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading news feeds">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-3 animate-pulse"
        >
          <div className="flex items-center gap-2">
            <div className="h-5 w-24 rounded-md bg-muted" />
            <div className="h-4 w-16 rounded-md bg-muted" />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-5 w-4/5 rounded-md bg-muted" />
              <div className="h-5 w-2/5 rounded-md bg-muted" />
            </div>
            <div className="h-9 w-24 rounded-xl bg-muted shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeedList() {
  const {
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
  } = useFeed();

  const { result, loading: validating, error: validationError, validate, clear } = useValidation();
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [cacheClearedToast, setCacheClearedToast] = useState(false);

  const filtered = articles.filter((a) => {
    const matchSource = !sourceFilter || a.source === sourceFilter;
    const q = searchQuery.toLowerCase();
    const matchQuery = !q || a.title.toLowerCase().includes(q) || a.source.toLowerCase().includes(q);
    return matchSource && matchQuery;
  });

  const handleValidate = useCallback(
    async (article: Article, forceRefresh = false) => {
      setSelectedArticle(article);
      try {
        const res = await validate({
          articleId: article.id,
          title: article.title,
          link: article.link,
          forceRefresh,
        });
        markValidated(article.id, res);
      } catch {
        // validation hook surfaces its own error state
      }
    },
    [validate, markValidated],
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedArticle(null);
    clear();
  }, [clear]);

  const handleClearCache = useCallback(async () => {
    await clearCache();
    setCacheClearedToast(true);
    setTimeout(() => setCacheClearedToast(false), 2200);
  }, [clearCache]);

  const cachedCount = Object.keys(cachedValidations).length;

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="rounded-2xl border border-border/80 bg-card/70 backdrop-blur-md p-4 shadow-sm space-y-4">
        <SearchFilter
          sources={sources}
          sourceFilter={sourceFilter}
          setSourceFilter={setSourceFilter}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <CachedIndicator label={`Local Cache · ${cachedCount} saved`} size="sm" />
            <span className="font-mono">
              {filtered.length} / {articles.length} headlines
            </span>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleClearCache}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors cursor-pointer"
            >
              {cacheClearedToast ? (
                <>
                  <Check size={13} className="text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Cleared</span>
                </>
              ) : (
                <>
                  <Trash2 size={13} />
                  <span>Clear cache</span>
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-accent transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin text-primary' : ''} aria-hidden="true" />
              <span>{loading ? 'Refreshing…' : 'Refresh feeds'}</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive text-sm"
        >
          <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Unable to load RSS feeds</p>
            <p className="text-xs opacity-90 mt-0.5">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Feed List */}
      {loading && articles.length === 0 ? (
        <FeedSkeleton />
      ) : filtered.length === 0 && !error ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center space-y-3"
        >
          <SearchX size={28} className="mx-auto text-muted-foreground/70" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">No matching headlines</p>
            <p className="text-xs text-muted-foreground">Try clearing your search query or selecting another RSS source.</p>
          </div>
          {(searchQuery || sourceFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSourceFilter('');
              }}
              className="inline-flex items-center rounded-xl bg-secondary px-3.5 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-accent transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </motion.div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((article, index) => (
            <FeedItem
              key={article.id}
              article={article}
              index={index}
              cachedResult={cachedValidations[article.id]}
              onValidate={(art) => void handleValidate(art, false)}
            />
          ))}
        </div>
      )}

      {/* Slide-over Verification Drawer */}
      <AnimatePresence>
        {selectedArticle && (
          <VerdictDrawer
            article={selectedArticle}
            result={result}
            loading={validating}
            error={validationError}
            onClose={handleCloseDrawer}
            onRetry={(forceRefresh) => void handleValidate(selectedArticle, forceRefresh)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
