import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { EditorialImage } from '../../components/common/EditorialImage';
import { ArticleItem } from '../../types';
import { formatReadMinutes } from '../../utils/format';

interface LightMomentSectionProps {
  articles: ArticleItem[];
}

export function LightMomentSection({ articles }: LightMomentSectionProps) {
  if (articles.length === 0) return null;
  const [leadArticle, ...otherArticles] = articles;

  return (
    <section aria-labelledby="light-moment-heading" className="py-10 sm:py-12 border-t border-[var(--border-hairline)]">
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[var(--accent-warm)]">
              片刻喘息
            </p>
            <h2
              id="light-moment-heading"
              className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
            >
              今日轻松一下
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              不必每分钟都保持严肃，用两三分钟的小趣事把肩颈松下来。
            </p>
          </div>

          <Link
            to="/columns/light-moment"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] underline-offset-4 hover:underline whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>进入轻松一刻</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Link
            to={`/articles/${leadArticle.id}`}
            className="group card-editorial lg:col-span-7 flex flex-col sm:flex-row rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] overflow-hidden hover:border-[var(--accent-sage)]/55"
          >
            <div className="sm:w-1/2 shrink-0">
              <EditorialImage
                src={leadArticle.coverImage}
                alt={leadArticle.coverAlt}
                titleFallback={leadArticle.title}
                aspectClassName="aspect-[4/3] sm:aspect-auto sm:h-full"
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                  <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                    {leadArticle.columnName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatReadMinutes(leadArticle.readMinutes)}</span>
                </div>
                <h3 className="mt-2.5 font-editorial text-xl font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
                  {leadArticle.title}
                </h3>
                <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                  {leadArticle.subtitle}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                文 / {leadArticle.author}
              </div>
            </div>
          </Link>

          <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
            {otherArticles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="compact" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
