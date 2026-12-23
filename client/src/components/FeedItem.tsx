import { motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, Eye, Clock } from 'lucide-react';
import type { Article, ValidationResult } from '@/types';
import { VerdictBadge } from './VerdictBadge';
import { CachedIndicator } from './CachedIndicator';

type FeedItemProps = {
  article: Article;
  index: number;
  cachedResult?: ValidationResult;
  onValidate: (article: Article) => void;
};

function formatRelativeTime(dateStr: string): string {
  const ts = new Date(dateStr).getTime();
  if (Number.isNaN(ts)) return '';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export function FeedItem({ article, index, cachedResult, onValidate }: FeedItemProps) {
  const relTime = formatRelativeTime(article.pubDate);
  const fullDate = new Date(article.pubDate).toLocaleString();

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.035, 0.35), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className="group relative rounded-2xl border border-border/80 bg-card/90 backdrop-blur-sm p-4 sm:p-5 transition-colors duration-200 hover:border-primary/40 hover:bg-card hover:shadow-md"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          {/* Meta Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
              {article.source}
            </span>
            {relTime && (
              <span className="inline-flex items-center gap-1 font-mono text-muted-foreground" title={fullDate}>
                <Clock size={11} aria-hidden="true" />
                <time dateTime={article.pubDate}>{relTime}</time>
              </span>
            )}
            {cachedResult && (
              <>
                <VerdictBadge verdict={cachedResult.verdict} size="sm" />
                <CachedIndicator label="cached" size="sm" />
              </>
            )}
          </div>

          {/* Headline */}
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link inline-flex items-start gap-1.5 font-serif text-base sm:text-lg font-semibold leading-snug text-foreground hover:text-primary transition-colors"
            title={article.title}
          >
            <span className="line-clamp-2">{article.title}</span>
            <ExternalLink
              size={14}
              className="shrink-0 mt-1 opacity-0 -translate-x-1 transition-all duration-200 group-hover/link:opacity-100 group-hover/link:translate-x-0 text-primary"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Action Button */}
        <div className="shrink-0 flex items-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onValidate(article)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer w-full sm:w-auto ${
              cachedResult
                ? 'border border-border bg-secondary/80 text-secondary-foreground hover:bg-secondary hover:border-primary/40'
                : 'bg-primary text-primary-foreground shadow-sm shadow-primary/20 hover:opacity-95'
            }`}
          >
            {cachedResult ? (
              <>
                <Eye size={14} aria-hidden="true" />
                <span>View Verdict</span>
              </>
            ) : (
              <>
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Validate</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
