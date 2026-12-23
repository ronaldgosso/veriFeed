import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ShieldCheck, Sun, Moon, Rss, Sparkles, Database, SearchCheck } from 'lucide-react';
import { FeedList } from '@/components/FeedList';

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('verifeed-theme');
    if (saved) return saved === 'dark';
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('verifeed-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-background text-foreground overflow-x-clip">
        {/* Ambient background glow + subtle grid */}
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-grid-pattern opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-primary/15 blur-[120px]" />
        </div>

        {/* Sticky Glass Header */}
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
                <ShieldCheck size={19} aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold tracking-tight text-base">VeriFeed</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono font-medium text-emerald-600 dark:text-emerald-400">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                    </span>
                    LIVE RSS
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground hidden sm:block">
                  Real-time AI Grounding &amp; Citation Engine
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-mono text-muted-foreground">
                Gemini + Tavily
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setDark((d) => !d)}
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/80 text-foreground hover:bg-accent transition-colors cursor-pointer"
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </motion.button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left / Main Feed Column */}
            <div className="lg:col-span-8 space-y-6">
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <Sparkles size={13} aria-hidden="true" />
                  <span>Zero-cost AI fact-checking</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                  Verify breaking headlines in real time.
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
                  Aggregates live headlines from direct RSS feeds and validates any story using Google Search grounding
                  and cross-check citations. Results are cached locally for 24 hours.
                </p>
              </motion.section>

              <FeedList />
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-border/80 bg-card/80 backdrop-blur-md p-5 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">Verification Pipeline</h2>
                  <span className="font-mono text-[11px] text-primary">3 Steps</span>
                </div>

                <ol className="space-y-4">
                  <li className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                      <Rss size={15} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">1. Direct RSS Ingestion</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        Headlines stream directly from configured news feeds with zero third-party aggregators.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <SearchCheck size={15} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">2. AI Grounding &amp; Citations</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        Click <span className="font-medium text-foreground">Validate</span> to verify claims via Gemini
                        Search grounding and Tavily cross-checking.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                      <Database size={15} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">3. 24h IndexedDB Cache</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        Validated verdicts persist locally in your browser so repeat checks cost zero API quota.
                      </p>
                    </div>
                  </li>
                </ol>
              </motion.div>
            </aside>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
