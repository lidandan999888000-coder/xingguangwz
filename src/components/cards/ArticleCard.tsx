import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleItem } from '../../types';
import { formatChineseDate, formatReadMinutes } from '../../utils/format';
import { EditorialImage } from '../common/EditorialImage';

interface ArticleCardProps {
  article: ArticleItem;
  variant?: 'standard' | 'compact' | 'bedtime';
  accentHex?: string;
}

export function ArticleCard({
  article,
  variant = 'standard',
  accentHex = '#5C7C63',
}: ArticleCardProps) {
  if (variant === 'compact') {
    return (
      <Link
        to={`/articles/${article.id}`}
        className="group block rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-5 transition-colors duration-150 hover:border-[var(--accent-sage)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
      >
        <div className="flex items-center justify-between gap-3 text-xs text-[var(--text-muted)] tabular-nums">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="font-medium text-[var(--text-secondary)]">
              {article.columnName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatReadMinutes(article.readMinutes)}</span>
          </div>
          <ArrowUpRight
            className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-sage)] transition-colors"
            aria-hidden="true"
          />
        </div>

        <h3 className="mt-2.5 font-editorial text-lg font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
          {article.title}
        </h3>

        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
          {article.excerpt}
        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
          <span>{article.author}</span>
          <span aria-hidden="true">·</span>
          <span>{formatChineseDate(article.publishedAt)}</span>
        </div>
      </Link>
    );
  }

  const isBedtime = variant === 'bedtime';

  return (
    <Link
      to={`/articles/${article.id}`}
      className={`group flex flex-col rounded-2xl border border-[var(--border-hairline)] overflow-hidden transition-colors duration-150 hover:border-[var(--accent-sage)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${
        isBedtime
          ? 'bg-[var(--bg-surface)]/80 dark:bg-[var(--bg-surface-elevated)]'
          : 'bg-[var(--bg-surface-elevated)]'
      }`}
    >
      {article.coverImage && (
        <EditorialImage
          src={article.coverImage}
          alt={article.coverAlt}
          titleFallback={article.title}
          accentHex={accentHex}
          aspectClassName="aspect-[4/3]"
        />
      )}

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
            <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
              {article.columnName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatReadMinutes(article.readMinutes)}</span>
          </div>

          <h3 className="mt-2.5 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
            {article.title}
          </h3>

          <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
            {article.subtitle}
          </p>
        </div>

        <div className="mt-5 pt-3.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
          <span>{article.author}</span>
          <span>{formatChineseDate(article.publishedAt)}</span>
        </div>
      </div>
    </Link>
  );
}
