import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { ArticleCard } from '../components/cards/ArticleCard';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { UiButton } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { articleService, columnService } from '../services/api';
import { ColumnSlug } from '../types';

const SUGGESTED_KEYWORDS = ['清晨', '台灯', '散步', '猫咪', '睡前', '节气'];

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<ColumnSlug | 'all'>('all');

  const columnsQuery = useAsyncData(() => columnService.getAllColumns(), []);
  const searchQuery = useAsyncData(
    () => articleService.searchArticles(query, selectedSlug),
    [query, selectedSlug],
    (list) => list.length === 0
  );

  return (
    <div className="py-8 sm:py-12 space-y-8">
      <header className="max-w-2xl">
        <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
          全文检索
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          寻找合拍的文字
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          输入标题关键词、作者或心境词汇，检索馆藏中的温暖原创文章。
        </p>

        <div className="mt-5 relative">
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例如：清晨、书店、睡前、猫咪..."
            aria-label="搜索心光日记文章"
            className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] pl-11 pr-12 py-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-sage)] min-h-[48px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索关键词"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>常搜词：</span>
          {SUGGESTED_KEYWORDS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => setQuery(word)}
              className="btn-tactile rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 cursor-pointer min-h-[36px]"
            >
              {word}
            </button>
          ))}
        </div>
      </header>

      {columnsQuery.data && (
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setSelectedSlug('all')}
            className={`btn-tactile px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap min-h-[40px] border ${
              selectedSlug === 'all'
                ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            全部栏目
          </button>
          {columnsQuery.data.slice(0, 6).map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => setSelectedSlug(col.slug)}
              className={`btn-tactile px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap min-h-[40px] border ${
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

      <div>
        {searchQuery.status === 'loading' && <LoadingSkeleton rows={3} />}
        {searchQuery.status === 'error' && (
          <ErrorState
            message={searchQuery.errorMessage ?? undefined}
            onRetry={searchQuery.retry}
          />
        )}
        {searchQuery.status === 'empty' && (
          <EmptyState
            title="没有找到完全匹配的篇目"
            description="试试缩短关键词，或者切换回全部栏目看看。"
            action={
              <UiButton
                onClick={() => {
                  setQuery('');
                  setSelectedSlug('all');
                }}
              >
                重置搜索条件
              </UiButton>
            }
          />
        )}
        {searchQuery.status === 'success' && searchQuery.data && (
          <div>
            <p className="mb-5 text-xs text-[var(--text-muted)] tabular-nums">
              共找到 {searchQuery.data.length} 篇相关内容
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchQuery.data.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
