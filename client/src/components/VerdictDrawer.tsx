import { useValidation } from '@/hooks/useValidation';
import { VerdictBadge } from './VerdictBadge';
import { Citations } from './Citations';
import { CachedIndicator } from './CachedIndicator';

type VerdictDrawerProps = { article: { id: string; title: string; link: string; pubDate: string; source: string }; onClose: () => void };

export function VerdictDrawer({ article, onClose }: VerdictDrawerProps) {
  const { result, loading, error } = useValidation();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Validation result"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg m-4 rounded-lg border border-border bg-card p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Validation result</h2>
          <button onClick={onClose} className="rounded-md hover:bg-accent hover:accent-foreground p-1.5">
            <span className="sr-only">Close</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold text-sm mb-1">{article.title}</h3>
          <div className="text-xs text-muted-foreground mb-2">{article.source}</div>
          <a href={article.link} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline break-all">{article.link}</a>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive text-sm mb-3">
            {error}
          </div>
        )}

        {!loading && result && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Verdict</span>
              <VerdictBadge verdict={result.verdict} />
            </div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm text-muted-foreground">Confidence</span>
              <span className="font-mono text-sm">{result.confidence}%</span>
              <span className="text-xs text-muted-foreground">{result.confidenceNote}</span>
            </div>
            <div className="flex items-center gap-2 mb-3 text-xs">
              <span className="font-medium text-muted-foreground">Provider:</span>
              <span className="capitalize">{result.provider}</span>
              {result.cached && <CachedIndicator size="sm" />}
            </div>
            <Citations citations={result.citations ?? []} searchSuggestions={result.searchSuggestions ?? []} />
          </div>
        )}

        {loading && !result && (
          <p className="text-sm text-muted-foreground">Validating…</p>
        )}
      </div>
    </div>
  );
}
