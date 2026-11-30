import { useState } from 'react';
import { ArticleCard } from '../components/cards/ArticleCard';
import { ColumnCard } from '../components/cards/ColumnCard';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { useAsyncData } from '../hooks/useAsyncData';
import { articleService, columnService } from '../services/api';
import { ColumnSlug } from '../types';

export function ColumnsPage() {
  const [selectedSlug, setSelectedSlug] = useState<ColumnSlug | 'all'>('all');

  const columnsQuery = useAsyncData(() => columnService.getAllColumns(), []);
  const articlesQuery = useAsyncData(
    () => articleService.getArticlesByColumn(selectedSlug),
    [selectedSlug],
    (list) => list.length === 0
  );

  return (
    <div className="py-8 sm:py-12 space-y-12">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
          内容版图
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          十二大内容栏目
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          每一栏都有自己的情绪色温与生活观察角度，你可以在下方按栏目筛选篇目，或点击卡片进入专栏频道。
        </p>
      </header>

      <section aria-label="栏目总览">
        {columnsQuery.status === 'loading' && <LoadingSkeleton rows={4} />}
        {columnsQuery.status === 'error' && (
          <ErrorState message={columnsQuery.errorMessage ?? undefined} onRetry={columnsQuery.retry} />
        )}
        {columnsQuery.status === 'success' && columnsQuery.data && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {columnsQuery.data.map((col, idx) => (
              <ColumnCard key={col.id} column={col} index={idx} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="column-filter-heading" className="pt-8 border-t border-[var(--border-hairline)]">
        <div className="flex flex-col gap-4 mb-6">
          <h2
            id="column-filter-heading"
            className="font-editorial text-2xl font-semibold text-[var(--text-primary)]"
          >
            按栏目浏览文章
          </h2>

          {columnsQuery.data && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedSlug('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[38px] whitespace-nowrap border ${
                  selectedSlug === 'all'
                    ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                全部栏目
              </button>
              {columnsQuery.data.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedSlug(col.slug)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[38px] whitespace-nowrap border ${
                    selectedSlug === col.slug
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {col.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {articlesQuery.status === 'loading' && <LoadingSkeleton rows={3} />}
        {articlesQuery.status === 'error' && (
          <ErrorState
            message={articlesQuery.errorMessage ?? undefined}
            onRetry={articlesQuery.retry}
          />
        )}
        {articlesQuery.status === 'empty' && (
          <EmptyState
            title="该栏目暂无示例文章"
            description="当前为 V1.0 演示阶段，你可以切换回全部栏目查看已收录的示例文章。"
            action={
              <button
                type="button"
                onClick={() => setSelectedSlug('all')}
                className="rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors cursor-pointer min-h-[44px]"
              >
                查看全部文章
              </button>
            }
          />
        )}
        {articlesQuery.status === 'success' && articlesQuery.data && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articlesQuery.data.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
