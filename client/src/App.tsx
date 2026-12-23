import { useState } from 'react';
import type { Article } from '@/types';
import { api } from '@/lib/api';

export function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = (await api.rssFeeds()) as { articles?: unknown[] };
      setArticles((data.articles ?? []) as Article[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feeds');
    } finally {
      setLoading(false);
    }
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
          Headlines are fetched directly from configured RSS feeds. AI validation runs server-side in this branch.
        </p>

        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border border-input bg-secondary px-4 py-2 text-sm font-medium hover:accent hover:accent-foreground disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? 'Loading…' : 'Load RSS feeds'}
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm mb-4">
            {error}
          </div>
        )}

        <div className="grid gap-3">
          {articles.length === 0 && !loading && !error ? (
            <p className="text-muted-foreground text-sm">No articles loaded. Click \"Load RSS feeds\".</p>
          ) : (
            articles.map((article) => (
              <div key={article.id} className="rounded-lg border border-border bg-card p-4">
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary font-medium hover:underline line-clamp-1 block"
                >
                  {article.title}
                </a>
                <div className="mt-1 text-xs text-muted-foreground">
                  {article.source} · {new Date(article.pubDate).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
