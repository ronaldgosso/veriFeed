import { FeedList } from '@/components/FeedList';

export function App() {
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
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl mb-2">Real-time news validation</h1>
            <p className="text-muted-foreground mb-6">
              Lists real-time headlines from direct RSS feeds and validates clicked items against AI grounding sources
              (Gemini with Google Search grounding, Jina AI cross-check). Previously validated headlines are cached
              locally with TTL so they never re-spend API quota.
            </p>
            <FeedList />
          </div>
          <aside className="w-full lg:w-72 flex-shrink-0 space-y-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-semibold mb-2">How it works</h3>
              <ul className="text-sm text-muted-foreground space-y-2 list-disc pl-5">
                <li>Headlines are fetched directly from configured RSS feeds.</li>
                <li>Click <b>Validate</b> to check a headline via Gemini (Google Search grounding).</li>
                <li>Enable <i>Deep Cross-Check</i> for Jina AI verification when confidence is low.</li>
                <li>Results are cached locally (24h TTL) — zero repeated API cost.</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
