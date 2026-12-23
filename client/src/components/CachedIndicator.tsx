import { DatabaseZap } from 'lucide-react';

type CachedIndicatorProps = {
  label?: string;
  size?: 'sm' | 'md';
};

export function CachedIndicator({ label, size = 'md' }: CachedIndicatorProps) {
  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border border-sky-500/25 bg-sky-500/10 font-medium text-sky-700 dark:text-sky-300 ${sizeClasses}`}
    >
      <DatabaseZap size={size === 'sm' ? 11 : 13} className="shrink-0 text-sky-500" aria-hidden="true" />
      <span>{label ?? 'Cached · Zero-cost'}</span>
    </span>
  );
}
