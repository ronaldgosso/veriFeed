type CachedIndicatorProps = { label?: string; size?: 'sm' | 'md' };

export function CachedIndicator({ label, size = 'md' }: CachedIndicatorProps) {
  const text = size === 'sm' ? 'text-[10px]' : 'text-xs';
  return (
    <span className={`inline-flex items-center gap-1 rounded-md bg-blue/10 border border-blue/20 px-2 py-0.5 font-medium text-blue-700 dark:text-blue-400 ${text}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
      {label ?? 'Cached — zero-cost mode'}
    </span>
  );
}
