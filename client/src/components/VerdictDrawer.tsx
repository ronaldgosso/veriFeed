import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, ExternalLink, Sparkles, RefreshCw, AlertCircle, Cpu } from 'lucide-react';
import type { Article, ValidationResult } from '@/types';
import { VerdictBadge } from './VerdictBadge';
import { Citations } from './Citations';
import { CachedIndicator } from './CachedIndicator';

type VerdictDrawerProps = {
  article: Article;
  result: ValidationResult | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: (forceRefresh?: boolean) => void;
};

const RING_COLORS: Record<string, string> = {
  LEGIT: 'text-emerald-500',
  MISLEADING: 'text-amber-500',
  FALSE: 'text-rose-500',
  UNVERIFIED: 'text-slate-400',
};

function ConfidenceRing({ confidence, verdict }: { confidence: number; verdict: string }) {
  const clamped = Math.max(0, Math.min(100, confidence));
  const strokeColor = RING_COLORS[verdict] ?? RING_COLORS.UNVERIFIED;

  return (
    <div className="relative flex items-center justify-center w-20 h-20 shrink-0">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r="33"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-muted/60"
        />
        <motion.circle
          cx="40"
          cy="40"
          r="33"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          className={strokeColor}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped / 100 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-lg font-bold tracking-tight text-foreground">{clamped}%</span>
        <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Score</span>
      </div>
    </div>
  );
}

export function VerdictDrawer({ article, result, loading, error, onClose, onRetry }: VerdictDrawerProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end items-end sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Validation result"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <motion.div
        initial={{ x: '100%', opacity: 0.8 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0.8 }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
        className="relative z-10 w-full sm:max-w-xl max-h-[90vh] sm:max-h-full bg-card border-t sm:border-t-0 sm:border-l border-border rounded-t-2xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/80 bg-card/90 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Sparkles size={16} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-foreground">AI Verification Report</h2>
              <p className="text-[11px] text-muted-foreground">Gemini Grounding + Cross-Check</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close verification report"
            className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Article Summary */}
          <div className="rounded-xl border border-border/80 bg-muted/25 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-semibold uppercase tracking-wider text-primary">{article.source}</span>
              <time className="font-mono">{new Date(article.pubDate).toLocaleDateString()}</time>
            </div>
            <h3 className="font-serif text-lg font-semibold leading-snug text-foreground">{article.title}</h3>
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline pt-1"
            >
              <span>Read original article</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="rounded-2xl border border-primary/25 bg-primary/5 p-6 flex flex-col items-center text-center space-y-4">
              <div className="relative flex items-center justify-center w-16 h-16">
                <motion.span
                  animate={{ scale: [1, 1.45, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-primary/25"
                />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary border border-primary/30">
                  <Sparkles size={22} className="animate-pulse" aria-hidden="true" />
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Grounding headline against live sources…</p>
                <p className="text-xs text-muted-foreground">
                  Checking Google Search citations &amp; cross-verifying claims
                </p>
              </div>
              <div className="w-full max-w-xs h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent"
                />
              </div>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 space-y-3">
              <div className="flex items-start gap-2.5 text-destructive">
                <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold">Verification failed</p>
                  <p className="text-destructive/90 mt-0.5">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRetry(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Retry verification</span>
              </button>
            </div>
          )}

          {/* Result State */}
          {!loading && result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Verdict + Confidence Hero Card */}
              <div className="rounded-2xl border border-border bg-gradient-to-br from-card via-card to-muted/40 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <ConfidenceRing confidence={result.confidence} verdict={result.verdict} />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <VerdictBadge verdict={result.verdict} size="lg" />
                      {result.cached && <CachedIndicator size="sm" />}
                    </div>
                    {result.confidenceNote && (
                      <p className="text-sm text-muted-foreground leading-relaxed">{result.confidenceNote}</p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                        <Cpu size={12} className="text-primary" aria-hidden="true" />
                        Provider: <span className="text-foreground capitalize font-medium">{result.provider}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onRetry(true)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                        title="Bypass local cache and re-run AI grounding"
                      >
                        <RefreshCw size={12} />
                        <span>Re-verify</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Citations & Suggested Searches */}
              <Citations
                citations={result.citations ?? []}
                searchSuggestions={result.searchSuggestions ?? []}
              />
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
