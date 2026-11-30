import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../components/common/EditorialImage';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { UiCard } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { columnService, dailyService } from '../services/api';

export function TopicsPage() {
  const topicsQuery = useAsyncData(async () => {
    const [topicsRes, columnsRes] = await Promise.all([
      dailyService.getTopics(),
      columnService.getAllColumns(),
    ]);
    return {
      data: {
        topics: topicsRes.data,
        columns: columnsRes.data,
      },
      isMock: true as const,
      sourceLabel: topicsRes.sourceLabel,
      timestamp: topicsRes.timestamp,
    };
  }, []);

  return (
    <div className="py-8 sm:py-12 space-y-10">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-warm)]">
          编辑策划 · 专题辑录
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          精选专题合辑
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          按生活季节与心境主题串联跨栏目的文章精选，每次翻开都是一本安静的小册子。
        </p>
      </header>

      {topicsQuery.status === 'loading' && <LoadingSkeleton rows={3} />}
      {topicsQuery.status === 'error' && (
        <ErrorState message={topicsQuery.errorMessage ?? undefined} onRetry={topicsQuery.retry} />
      )}
      {topicsQuery.status === 'empty' && (
        <EmptyState title="暂无专题合辑" description="编辑部正在策划新一期专题内容。" />
      )}
      {topicsQuery.status === 'success' && topicsQuery.data && (
        <div className="space-y-6">
          {topicsQuery.data.topics.map((topic, index) => {
            const linkedColumns = topic.columnSlugs
              .map((slug) => topicsQuery.data?.columns.find((c) => c.slug === slug))
              .filter(Boolean);

            return (
              <UiCard
                key={topic.id}
                tone="elevated"
                padding="none"
                radius="lg"
                className="overflow-hidden grid grid-cols-1 lg:grid-cols-12"
              >
                {topic.coverImage && (
                  <div className="lg:col-span-5">
                    <EditorialImage
                      src={topic.coverImage}
                      alt={topic.coverAlt ?? topic.title}
                      titleFallback={topic.title}
                      aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[210px]"
                    />
                  </div>
                )}

                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                      <span className="font-medium text-[var(--accent-warm)]">
                        专题 0{index + 1}
                      </span>
                      <span>收录 {topic.articleCount} 篇</span>
                    </div>

                    <h2 className="mt-2.5 font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                      {topic.title}
                    </h2>

                    <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {topic.subtitle}
                    </p>

                    {topic.curatorNote && (
                      <p className="mt-4 rounded-xl bg-[var(--bg-apricot-soft)]/70 px-4 py-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        卷首导语：{topic.curatorNote}
                      </p>
                    )}

                    {linkedColumns.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-[var(--text-muted)]">关联栏目：</span>
                        {linkedColumns.map((col) =>
                          col ? (
                            <Link
                              key={col.id}
                              to={`/columns/${col.slug}`}
                              className="inline-flex items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-3 py-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 transition-colors min-h-[34px]"
                            >
                              {col.name}
                            </Link>
                          ) : null
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--border-hairline)]">
                    <Link
                      to={`/columns/${topic.columnSlugs[0]}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 min-h-[40px]"
                    >
                      <span>进入主栏目开始阅读</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </UiCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
