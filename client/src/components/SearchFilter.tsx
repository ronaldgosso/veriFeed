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
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative">
          <label className="absolute -left-[2px] top-1/2 -translate-y-1/2 z-10 pl-2 text-xs font-medium text-muted-foreground">Source</label>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">All sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="relative">
          <label className="absolute -left-[2px] top-1/2 -translate-y-1/2 z-10 pl-2 text-xs font-medium text-muted-foreground">Search</label>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headlines…"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm pl-8 outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}
