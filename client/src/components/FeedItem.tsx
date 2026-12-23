import { useState } from 'react';
import { useFeed } from '@/hooks/useFeed';
import { useValidation } from '@/hooks/useValidation';
import { CachedIndicator } from './CachedIndicator';
import { VerdictDrawer } from './VerdictDrawer';

type FeedItemProps = { article: { id: string; title: string; link: string; pubDate: string; source: string; feedTitle?: string } };

export function FeedItem({ article }: FeedItemProps) {
  const [open, setOpen] = useState(false);
  const { validate } = useValidation();
  const { cachedValidations } = useFeed();

  const handleValidate = async () => {
    setOpen(true);
    try {
      await validate({ articleId: article.id, title: article.title, link: article.link });
    } catch {
      // validation hook surfaces its own error state
    }
  };

  const cached = cachedValidations[article.id];
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary font-medium hover:underline line-clamp-1 block"
          title={article.title}
        >
          {article.title}
        </a>
        <button
          onClick={handleValidate}
          className="rounded-md border border-input bg-secondary px-3 py-1.5 text-xs font-medium ring-offset-transition hover:accent hover:accent-foreground"
        >
          Validate
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <span>{article.source}</span>
        <span>·</span>
        <time>{new Date(article.pubDate).toLocaleDateString()}</time>
        {cached && <CachedIndicator label="cached" size="sm" />}
      </div>
      {open && <VerdictDrawer article={article} onClose={() => setOpen(false)} />}
    </div>
  );
}
