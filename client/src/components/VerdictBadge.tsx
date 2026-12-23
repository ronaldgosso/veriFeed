type VerdictBadgeProps = { verdict: string; size?: 'sm' | 'md' };

export function VerdictBadge({ verdict, size = 'md' }: VerdictBadgeProps) {
  const config: Record<string, { bg: string; text: string; border: string }> = {
    LEGIT: { bg: 'bg-green/10', text: 'text-green-800 dark:text-green-400', border: 'border-green/20' },
    MISLEADING: { bg: 'bg-amber/10', text: 'text-amber-800 dark:text-amber-400', border: 'border-amber/20' },
    UNVERIFIED: { bg: 'bg-slate/10', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate/20' },
    FALSE: { bg: 'bg-red/10', text: 'text-red-800 dark:text-red-400', border: 'border-red/20' },
  };
  const c = config[verdict] ?? config.UNVERIFIED;
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${c.border} ${c.bg} ${c.text} ${textClass}`}>
      {verdict}
    </span>
  );
}
