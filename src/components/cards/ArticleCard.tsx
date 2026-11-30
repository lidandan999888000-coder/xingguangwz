import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleItem } from '../../types';
import { formatChineseDate, formatReadMinutes } from '../../utils/format';
import { EditorialImage } from '../common/EditorialImage';

interface ArticleCardProps {
  article: ArticleItem;
  variant?: 'hero' | 'standard' | 'compact' | 'bedtime';
  accentHex?: string;
}

export function ArticleCard({
  article,
  variant = 'standard',
  accentHex = '#526B58',
}: ArticleCardProps) {
  if (variant === 'hero') {
    return (
      <Link
        to={`/articles/${article.id}`}
        className="group card-editorial grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] overflow-hidden hover:border-[var(--accent-sage)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
      >
        <div className="lg:col-span-7">
          <EditorialImage
            src={article.coverImage}
            alt={article.coverAlt}
            titleFallback={article.title}
            accentHex={accentHex}
            aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[220px]"
          />
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                {article.columnName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.issueNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{formatReadMinutes(article.readMinutes)}</span>
            </div>

            <h3 className="mt-3 font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-[1.38] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
              {article.title}
            </h3>

            <p className="mt-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-[1.78] line-clamp-3">
              {article.subtitle}
            </p>

            <p className="mt-2.5 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed line-clamp-2">
              {article.excerpt}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
            <span>
              文 / {article.author} · {formatChineseDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] whitespace-nowrap shrink-0">
              <span>细读全文</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link
        to={`/articles/${article.id}`}
        className="group card-editorial flex items-stretch gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4 sm:p-5 hover:border-[var(--accent-sage)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
      >
        {article.coverImage && (
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-[var(--border-hairline)]">
            <EditorialImage
              src={article.coverImage}
              alt={article.coverAlt}
              titleFallback={article.title}
              accentHex={accentHex}
              aspectClassName="w-full h-full"
            />
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  {article.columnName}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatReadMinutes(article.readMinutes)}</span>
              </div>
              <ArrowUpRight
                className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-sage)] transition-colors"
                aria-hidden="true"
              />
            </div>

            <h3 className="mt-1.5 font-editorial text-base sm:text-[17px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
              {article.title}
            </h3>

            <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
              {article.excerpt}
            </p>
          </div>

          <div className="mt-3 flex items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
            <span>{article.author}</span>
            <span aria-hidden="true">·</span>
            <span>{formatChineseDate(article.publishedAt)}</span>
          </div>
        </div>
      </Link>
    );
  }

  const isBedtime = variant === 'bedtime';

  return (
    <Link
      to={`/articles/${article.id}`}
      className={`group card-editorial flex flex-col rounded-2xl border border-[var(--border-hairline)] overflow-hidden hover:border-[var(--accent-sage)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${
        isBedtime
          ? 'bg-[var(--bg-surface)]/85 dark:bg-[var(--bg-surface-elevated)]'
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

          <h3 className="mt-2.5 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-[1.42] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
            {article.title}
          </h3>

          <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-[1.72] line-clamp-2">
            {article.subtitle}
          </p>
        </div>

        <div className="mt-5 pt-3.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
          <span>文 / {article.author}</span>
          <span>{formatChineseDate(article.publishedAt)}</span>
        </div>
      </div>
    </Link>
  );
}
