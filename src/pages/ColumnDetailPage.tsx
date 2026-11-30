import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ArticleCard } from '../components/cards/ArticleCard';
import { EditorialImage } from '../components/common/EditorialImage';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { useAsyncData } from '../hooks/useAsyncData';
import { useTheme } from '../hooks/useTheme';
import { articleService, columnService } from '../services/api';

export function ColumnDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { isDark } = useTheme();

  const detailQuery = useAsyncData(async () => {
    const [columnRes, articlesRes] = await Promise.all([
      columnService.getColumnBySlug(slug),
      articleService.getArticlesByColumn(slug as never),
    ]);
    return {
      data: {
        column: columnRes.data,
        articles: articlesRes.data,
      },
      isMock: true as const,
      sourceLabel: columnRes.sourceLabel,
      timestamp: columnRes.timestamp,
    };
  }, [slug]);

  if (detailQuery.status === 'loading') {
    return (
      <div className="py-10 space-y-8">
        <LoadingSkeleton rows={3} />
      </div>
    );
  }

  if (detailQuery.status === 'error') {
    return (
      <div className="py-12">
        <ErrorState
          message={detailQuery.errorMessage ?? undefined}
          onRetry={detailQuery.retry}
        />
      </div>
    );
  }

  const column = detailQuery.data?.column;
  const articles = detailQuery.data?.articles ?? [];

  if (!column) {
    return (
      <div className="py-12">
        <EmptyState
          title="没有找到这个栏目"
          description="该栏目链接可能已调整，请返回十二栏目总览重新挑选。"
          action={
            <Link
              to="/columns"
              className="rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px] inline-flex items-center"
            >
              返回全部栏目
            </Link>
          }
        />
      </div>
    );
  }

  const accent = isDark ? column.theme.darkAccentHex : column.theme.accentHex;
  const softBg = isDark ? column.theme.darkSoftBgHex : column.theme.softBgHex;

  return (
    <div className="py-8 sm:py-12 space-y-10">
      <div>
        <Link
          to="/columns"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>返回十二栏目</span>
        </Link>

        <header
          className="mt-4 rounded-3xl border border-[var(--border-hairline)] overflow-hidden card-editorial"
          style={{ backgroundColor: softBg }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <div
                className="flex flex-wrap items-center gap-2 text-xs font-medium tabular-nums"
                style={{ color: accent }}
              >
                <span>专栏频道</span>
                <span aria-hidden="true">·</span>
                <span>{column.englishLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{column.articleCount} 篇收录</span>
              </div>

              <h1 className="mt-3 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
                {column.name}
              </h1>
              <p className="mt-2.5 font-editorial text-base sm:text-lg text-[var(--text-secondary)]">
                {column.subtitle}
              </p>
              <p className="mt-3.5 text-sm text-[var(--text-secondary)] leading-[1.8] max-w-xl">
                {column.description}
              </p>
            </div>

            {column.coverImage && (
              <div className="lg:col-span-5">
                <EditorialImage
                  src={column.coverImage}
                  alt={column.coverAlt ?? column.name}
                  titleFallback={column.name}
                  accentHex={accent}
                  aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[200px]"
                />
              </div>
            )}
          </div>
        </header>
      </div>

      {articles.length === 0 ? (
        <EmptyState
          title="该栏目文章正在编排中"
          description="V1.0 演示阶段优先收录了首页代表性篇目，你可以先浏览其他栏目文章。"
          action={
            <Link
              to="/columns"
              className="rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px] inline-flex items-center"
            >
              浏览其他栏目
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              accentHex={accent}
            />
          ))}
        </div>
      )}
    </div>
  );
}
