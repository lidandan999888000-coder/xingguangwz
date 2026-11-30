import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { useAsyncData } from '../hooks/useAsyncData';
import { dailyService } from '../services/api';

export function TopicsPage() {
  const topicsQuery = useAsyncData(() => dailyService.getTopics(), []);

  return (
    <div className="py-8 sm:py-12 space-y-10">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
          策展专题 · V1.0 导览
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          精选专题合辑
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          按生活季节与心境主题串联跨栏目的文章精选。完整专题订阅与个人收藏功能将在后续版本上线。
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topicsQuery.data.map((topic, index) => (
            <div
              key={topic.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                  <span>专题 0{index + 1}</span>
                  <span>收录 {topic.articleCount} 篇</span>
                </div>
                <h2 className="mt-3 font-editorial text-xl font-semibold text-[var(--text-primary)] leading-snug">
                  {topic.title}
                </h2>
                <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {topic.subtitle}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-hairline)]">
                <Link
                  to={`/columns/${topic.columnSlugs[0]}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
                >
                  <span>进入关联栏目阅读</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
