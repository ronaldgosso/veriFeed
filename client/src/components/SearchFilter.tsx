import { motion } from 'framer-motion';
import { Search, X, Filter } from 'lucide-react';

export function SearchFilter({
  sources,
  sourceFilter,
  setSourceFilter,
  searchQuery,
  setSearchQuery,
}: {
  sources: string[];
  sourceFilter: string;
  setSourceFilter: (v: string) => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Search Input */}
        <div className="relative sm:col-span-7">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search headlines"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headlines or sources…"
            className="w-full rounded-xl border border-input bg-card/80 backdrop-blur-sm py-2.5 pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground/70 shadow-sm outline-none transition-all focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Source Select */}
        <div className="relative sm:col-span-5">
          <Filter
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <select
            aria-label="Filter by RSS source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full appearance-none rounded-xl border border-input bg-card/80 backdrop-blur-sm py-2.5 pl-10 pr-8 text-sm text-foreground shadow-sm outline-none transition-all focus:border-primary/60 focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            <option value="">All RSS sources ({sources.length})</option>
            {sources.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
            ▾
          </span>
        </div>
      </div>

      {/* Quick Source Pills */}
      {sources.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {['', ...sources].map((src) => {
            const active = sourceFilter === src;
            const label = src === '' ? 'All Feeds' : src;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`relative shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent/70'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeSourcePill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
