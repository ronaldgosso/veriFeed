import { motion } from 'framer-motion';
import { ArrowUpRight, Globe, Search, Link2 } from 'lucide-react';

type CitationsProps = {
  citations: Array<{ title: string; url: string }>;
  searchSuggestions: string[];
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

export function Citations({ citations, searchSuggestions }: CitationsProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border/80 bg-muted/30 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Link2 size={14} className="text-primary" aria-hidden="true" />
            Sources &amp; Citations
          </h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            {citations.length} {citations.length === 1 ? 'source' : 'sources'}
          </span>
        </div>

        {citations.length > 0 ? (
          <ul className="space-y-2">
            {citations.map((c, i) => (
              <motion.li
                key={`${c.url}-${i}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.05, 0.3) }}
              >
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-card/90 p-3 transition-all duration-200 hover:border-primary/40 hover:bg-card hover:shadow-sm"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground mb-1">
                      <Globe size={11} className="shrink-0 text-primary/70" aria-hidden="true" />
                      <span className="truncate">{getHostname(c.url)}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {c.title || c.url}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 mt-0.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </a>
              </motion.li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground py-2">No external citations returned for this headline.</p>
        )}
      </div>

      {searchSuggestions.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-muted/30 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <Search size={14} className="text-primary" aria-hidden="true" />
            Cross-Check Queries
          </h3>
          <div className="flex flex-wrap gap-2">
            {searchSuggestions.map((s, i) => (
              <motion.button
                key={`${s}-${i}`}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  const url = `https://www.google.com/search?q=${encodeURIComponent(s)}`;
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary cursor-pointer"
              >
                <Search size={11} className="text-muted-foreground" aria-hidden="true" />
                <span>{s}</span>
                <ArrowUpRight size={11} className="text-muted-foreground" aria-hidden="true" />
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
