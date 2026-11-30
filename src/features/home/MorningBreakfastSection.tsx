import { ArrowRight, BookOpen, CalendarCheck2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../../components/common/EditorialImage';
import { ArticleItem } from '../../types';
import { formatChineseDate, formatReadMinutes, getGreetingPeriod } from '../../utils/format';

interface MorningBreakfastSectionProps {
  article: ArticleItem;
  extraMorningArticle?: ArticleItem;
}

export function MorningBreakfastSection({
  article,
  extraMorningArticle,
}: MorningBreakfastSectionProps) {
  const greeting = getGreetingPeriod();
  const leadPassage = article.content[0] ?? article.excerpt;

  return (
    <section aria-labelledby="magazine-cover-heading" className="pt-6 sm:pt-10 pb-8 space-y-8">
      {/* 刊物题头条：问候语、期刊期号与品牌情绪副标题 */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            {greeting}
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
          <span className="tabular-nums text-[var(--text-muted)]">{article.issueNumber}</span>
          <span aria-hidden="true" className="hidden sm:inline text-[var(--text-muted)]">·</span>
          <span className="hidden sm:inline text-[var(--text-secondary)]">
            每天一点光，照亮平凡生活
          </span>
        </div>

        <Link
          to="/checkin"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <CalendarCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>今日阅读打卡</span>
        </Link>
      </div>

      {/* 一、首屏主视觉区域（现代生活杂志封面风格） */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <Link
            to={`/articles/${article.id}`}
            className="group lg:col-span-7 block bg-[var(--bg-surface)] overflow-hidden"
          >
            <EditorialImage
              src={article.coverImage}
              alt={article.coverAlt}
              titleFallback={article.title}
              aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px] sm:min-h-[320px]"
            />
          </Link>

          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                <span className="font-medium text-[var(--accent-warm)]">
                  本期封面推荐
                </span>
                <span aria-hidden="true">·</span>
                <Link
                  to={`/columns/${article.columnSlug}`}
                  className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
                >
                  {article.columnName}
                </Link>
                <span aria-hidden="true">·</span>
                <span>{formatReadMinutes(article.readMinutes)}</span>
              </div>

              <h1
                id="magazine-cover-heading"
                className="mt-4 font-editorial text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[var(--text-primary)] leading-[1.34]"
              >
                <Link
                  to={`/articles/${article.id}`}
                  className="hover:text-[var(--accent-sage-ink)] dark:hover:text-[var(--accent-sage)] transition-colors"
                >
                  {article.title}
                </Link>
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-[1.8]">
                {article.subtitle}
              </p>

              <p className="mt-3 text-xs sm:text-sm text-[var(--text-muted)] leading-[1.75] line-clamp-3">
                {article.excerpt}
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[var(--text-muted)] tabular-nums">
                <span>文 / {article.author}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{formatChineseDate(article.publishedAt)}</span>
              </div>

              <Link
                to={`/articles/${article.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>开始今日阅读</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 二、每日精神早餐：今日主题、情绪引导与短篇晨读 */}
      <div
        aria-labelledby="morning-breakfast-heading"
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
              <span>每日精神早餐 · 今日晨读主题</span>
            </div>
            <h2
              id="morning-breakfast-heading"
              className="font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug"
            >
              在热茶变凉之前，先把这一天的呼吸放平
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-[1.8]">
              “{leadPassage}”
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[var(--border-hairline)] lg:pl-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                编辑部今日陪读提示
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {extraMorningArticle
                  ? `配读推荐：《${extraMorningArticle.title}》（${extraMorningArticle.readMinutes} 分钟）`
                  : '选一个不受屏幕打扰的小片刻，慢慢读完这一篇。'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/articles/${article.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 transition-colors min-h-[40px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                <span>读完本期早餐</span>
              </Link>
              {extraMorningArticle && (
                <Link
                  to={`/articles/${extraMorningArticle.id}`}
                  className="text-xs sm:text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
                >
                  再读一篇生活美学
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
