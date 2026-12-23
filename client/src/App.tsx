import { validationCache } from '@/lib/cache';

export function App() {
  const clearCache = async () => {
    await validationCache.clear();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-blur]:bg-background/80">
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">VF</span>
            <span className="font-semibold tracking-tight">VeriFeed</span>
          </div>
          <div className="text-xs text-muted-foreground">Zero-cost · RSS + AI grounding</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 md:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl mb-2">Real-time news validation</h1>
        <p className="text-muted-foreground mb-6">
          Lists real-time headlines from direct RSS feeds and validates clicked items against AI grounding sources.
          Previously validated headlines are cached locally (IndexedDB + TTL) so they never re-spend API quota.
        </p>

        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="font-semibold mb-3">Feed list (coming in feat/rss-feed-ingest)</h2>
          <p className="text-sm text-muted-foreground">
            Direct RSS feed ingestion and the validation UI are implemented in the next feature branches.
          </p>
          <button
            onClick={clearCache}
            className="mt-4 text-xs underline underline-offset-4 hover:text-destructive text-muted-foreground"
          >
            Clear validation cache
          </button>
        </div>
      </main>
    </div>
  );
}
