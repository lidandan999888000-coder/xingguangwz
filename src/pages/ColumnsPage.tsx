import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../components/cards/ArticleCard';
import { ColumnCard } from '../components/cards/ColumnCard';
import { EditorialImage } from '../components/common/EditorialImage';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { UiButton, UiSectionHeader } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { useTheme } from '../hooks/useTheme';
import { articleService, columnService } from '../services/api';
import { ColumnSlug } from '../types';

export function ColumnsPage() {
  const { isDark } = useTheme();
  const [selectedSlug, setSelectedSlug] = useState<ColumnSlug | 'all'>('all');

  const columnsQuery = useAsyncData(() => columnService.getAllColumns(), []);
  const articlesQuery = useAsyncData(
    () => articleService.getArticlesByColumn(selectedSlug),
    [selectedSlug],
    (list) => list.length === 0
  );

  const columns = columnsQuery.data ?? [];
  const [leadColumn, ...otherColumns] = columns;

  return (
    <div className="py-8 sm:py-12 space-y-12">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
          内容版图 · 杂志专栏目录
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          十二大内容栏目
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          每一栏都有自己的情绪色温与生活观察角度，你可以在下方按栏目筛选篇目，或点击专栏封面进入阅读。
        </p>
      </header>

      <section aria-label="栏目总览" className="space-y-6">
        {columnsQuery.status === 'loading' && <LoadingSkeleton rows={4} />}
        {columnsQuery.status === 'error' && (
          <ErrorState message={columnsQuery.errorMessage ?? undefined} onRetry={columnsQuery.retry} />
        )}
        {columnsQuery.status === 'success' && leadColumn && (
          <>
            {/* 主推头栏横幅：打破千篇一律的等宽网格 */}
            <Link
              to={`/columns/${leadColumn.slug}`}
              className="group block overflow-hidden rounded-[28px] border border-[var(--border-hairline)] card-editorial"
              style={{
                backgroundColor: isDark
                  ? leadColumn.theme.darkSoftBgHex
                  : leadColumn.theme.softBgHex,
              }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span
                      className="font-semibold"
                      style={{
                        color: isDark
                          ? leadColumn.theme.darkAccentHex
                          : leadColumn.theme.accentHex,
                      }}
                    >
                      01 · 刊首重点栏目
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--text-muted)]">{leadColumn.englishLabel}</span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--text-muted)]">{leadColumn.articleCount} 篇收录</span>
                  </div>

                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
                      {leadColumn.name}
                    </h2>
                    <p className="mt-2 font-editorial text-base text-[var(--text-secondary)]">
                      {leadColumn.subtitle}
                    </p>
                    <p className="mt-3 text-sm text-[var(--text-secondary)] leading-[1.82] max-w-xl">
                      {leadColumn.description}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                    <span>进入专栏阅读</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </div>

                {leadColumn.coverImage && (
                  <div className="lg:col-span-5">
                    <EditorialImage
                      src={leadColumn.coverImage}
                      alt={leadColumn.coverAlt ?? leadColumn.name}
                      titleFallback={leadColumn.name}
                      aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[210px]"
                    />
                  </div>
                )}
              </div>
            </Link>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {otherColumns.map((col, idx) => (
                <ColumnCard key={col.id} column={col} index={idx + 1} />
              ))}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="column-filter-heading" className="pt-10 border-t border-[var(--border-hairline)]">
        <UiSectionHeader
          kicker="分类筛选"
          title="按栏目浏览文章"
          titleId="column-filter-heading"
        />

        {columns.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => setSelectedSlug('all')}
              className={`btn-tactile px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer min-h-[40px] whitespace-nowrap border ${
                selectedSlug === 'all'
                  ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              全部栏目
            </button>
            {columns.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedSlug(col.slug)}
                className={`btn-tactile px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer min-h-[40px] whitespace-nowrap border ${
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

        {articlesQuery.status === 'loading' && <LoadingSkeleton rows={3} />}
        {articlesQuery.status === 'error' && (
          <ErrorState
            message={articlesQuery.errorMessage ?? undefined}
            onRetry={articlesQuery.retry}
          />
        )}
        {articlesQuery.status === 'empty' && (
          <EmptyState
            title="该栏目暂无收录文章"
            description="编辑部正在整理更多篇目，你可以切换回全部栏目浏览已发布内容。"
            action={
              <UiButton onClick={() => setSelectedSlug('all')}>
                查看全部文章
              </UiButton>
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
