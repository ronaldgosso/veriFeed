type CitationsProps = { citations: Array<{ title: string; url: string }>; searchSuggestions: string[] };

export function Citations({ citations, searchSuggestions }: CitationsProps) {
  return (
    <div className="mt-4 rounded-lg border border-border bg-card p-4">
      <h3 className="font-semibold mb-2">Sources &amp; citations</h3>
      {citations.length > 0 ? (
        <ul className="space-y-2 text-sm">
          {citations.map((c, i) => (
            <li key={i}>
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                {c.title || c.url}
              </a>
              <div className="text-[11px] text-muted-foreground truncate">{c.url}</div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No citations returned.</p>
      )}
      {searchSuggestions.length > 0 && (
        <>
          <h3 className="font-semibold mt-4 mb-2">Suggested searches</h3>
          <div className="flex flex-wrap gap-2">
            {searchSuggestions.map((s, i) => (
              <button
                key={i}
                className="rounded-md border border-input bg-secondary px-3 py-1.5 text-xs text-sm hover:accent hover:accent-foreground"
                onClick={() => {
                  const url = `https://www.google.com/search?q=${encodeURIComponent(s)}`;
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
