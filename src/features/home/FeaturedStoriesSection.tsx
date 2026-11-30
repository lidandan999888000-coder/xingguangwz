import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { ArticleItem } from '../../types';

interface FeaturedStoriesSectionProps {
  articles: ArticleItem[];
}

export function FeaturedStoriesSection({ articles }: FeaturedStoriesSectionProps) {
  const leadPair = articles.slice(0, 2);
  const secondaryList = articles.slice(2);

  return (
    <section aria-labelledby="featured-stories-heading" className="py-10 border-t border-[var(--border-hairline)]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            编辑部选读
          </p>
          <h2
            id="featured-stories-heading"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
          >
            精选故事
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            写给普通日子的长短篇记述，记录细微却真实的力量。
          </p>
        </div>

        <Link
          to="/columns"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <span>浏览更多故事</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {leadPair.map((article) => (
          <ArticleCard key={article.id} article={article} variant="standard" />
        ))}
      </div>

      {secondaryList.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {secondaryList.map((article) => (
            <ArticleCard key={article.id} article={article} variant="compact" />
          ))}
        </div>
      )}
    </section>
  );
}
