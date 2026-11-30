import { ArrowRight, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../../components/common/EditorialImage';
import { useTheme } from '../../hooks/useTheme';
import { ArticleItem } from '../../types';
import { formatChineseDate, formatReadMinutes, getGreetingPeriod } from '../../utils/format';

interface MorningBreakfastSectionProps {
  article: ArticleItem;
}

export function MorningBreakfastSection({ article }: MorningBreakfastSectionProps) {
  const { isDark, toggleTheme } = useTheme();
  const greeting = getGreetingPeriod();

  return (
    <section aria-labelledby="morning-breakfast-heading" className="pt-6 sm:pt-10 pb-10">
      {/* 刊物题头条：问候语、口号与桌面端深色阅读模式快捷开关 */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-7 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            每日精神早餐
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
          <span>{greeting}</span>
          <span aria-hidden="true" className="hidden sm:inline text-[var(--text-muted)]">·</span>
          <span className="hidden sm:inline text-[var(--text-muted)]">每天一点光，照亮平凡生活</span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="hidden md:inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isDark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>切换奶油日间</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>深色阅读模式</span>
            </>
          )}
        </button>
      </div>

      {/* 主推刊首文章：桌面双栏等高，手机竖屏图文上下顺滑阅读 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        <Link
          to={`/articles/${article.id}`}
          className="group lg:col-span-7 block rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <EditorialImage
            src={article.coverImage}
            alt={article.coverAlt}
            titleFallback={article.title}
            aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[220px]"
          />
        </Link>

        <div className="lg:col-span-5 flex flex-col justify-between py-1 sm:py-2">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                {article.issueNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.columnName}</span>
              <span aria-hidden="true">·</span>
              <span>{formatReadMinutes(article.readMinutes)}</span>
            </div>

            <h1
              id="morning-breakfast-heading"
              className="mt-3.5 font-editorial text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[var(--text-primary)] leading-[1.32]"
            >
              <Link
                to={`/articles/${article.id}`}
                className="hover:text-[var(--accent-sage-ink)] dark:hover:text-[var(--accent-sage)] transition-colors"
              >
                {article.title}
              </Link>
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-[1.75]">
              {article.subtitle}
            </p>

            <p className="mt-3 text-sm text-[var(--text-muted)] leading-relaxed line-clamp-3">
              {article.excerpt}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[var(--text-muted)] tabular-nums">
              <span>作者：{article.author}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{formatChineseDate(article.publishedAt)}</span>
            </div>

            <Link
              to={`/articles/${article.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>开始今日阅读</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
