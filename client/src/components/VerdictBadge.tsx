import { ShieldCheck, AlertTriangle, ShieldAlert, HelpCircle } from 'lucide-react';

type VerdictBadgeProps = {
  verdict: string;
  size?: 'sm' | 'md' | 'lg';
};

const VERDICT_CONFIG: Record<
  string,
  {
    bg: string;
    text: string;
    border: string;
    dot: string;
    Icon: typeof ShieldCheck;
  }
> = {
  LEGIT: {
    bg: 'bg-emerald-500/12 dark:bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-500',
    Icon: ShieldCheck,
  },
  MISLEADING: {
    bg: 'bg-amber-500/12 dark:bg-amber-500/15',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-500/30',
    dot: 'bg-amber-500',
    Icon: AlertTriangle,
  },
  FALSE: {
    bg: 'bg-rose-500/12 dark:bg-rose-500/15',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-500/30',
    dot: 'bg-rose-500',
    Icon: ShieldAlert,
  },
  UNVERIFIED: {
    bg: 'bg-slate-500/10 dark:bg-slate-400/10',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-500/25',
    dot: 'bg-slate-400',
    Icon: HelpCircle,
  },
};

export function VerdictBadge({ verdict, size = 'md' }: VerdictBadgeProps) {
  const c = VERDICT_CONFIG[verdict] ?? VERDICT_CONFIG.UNVERIFIED;
  const { Icon } = c;

  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-[11px] gap-1'
      : size === 'lg'
        ? 'px-3.5 py-1.5 text-sm gap-2'
        : 'px-2.5 py-1 text-xs gap-1.5';

  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;

  return (
    <span
      className={`inline-flex items-center rounded-full border font-mono font-semibold tracking-wide uppercase ${c.border} ${c.bg} ${c.text} ${sizeClasses}`}
    >
      <Icon size={iconSize} className="shrink-0" aria-hidden="true" />
      <span>{verdict}</span>
    </span>
  );
}
