import { ArrowRight, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { EditorialImage } from '../../components/common/EditorialImage';
import { useTheme } from '../../hooks/useTheme';
import { ArticleItem } from '../../types';
import { formatChineseDate, formatReadMinutes } from '../../utils/format';

interface BedtimeReadingSectionProps {
  articles: ArticleItem[];
}

export function BedtimeReadingSection({ articles }: BedtimeReadingSectionProps) {
  const { isDark, toggleTheme } = useTheme();
  if (articles.length === 0) return null;

  const [leadBedtime, ...moreBedtime] = articles;

  return (
    <section aria-labelledby="bedtime-reading-heading" className="py-10 sm:py-12 border-t border-[var(--border-hairline)]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            夜间低噪专栏
          </p>
          <h2
            id="bedtime-reading-heading"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
          >
            睡前阅读
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            关掉白天刺眼的喧闹，选一篇节奏柔和的故事陪你安心入眠。
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
        >
          {isDark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
              <span>切回日间纸感</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>切换睡前暗色模式</span>
            </>
          )}
        </button>
      </div>

      {/* 睡前主推横版深林夜读卡片 */}
      <Link
        to={`/articles/${leadBedtime.id}`}
        className="group card-editorial grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#374238] bg-[#242B25] text-[#EAE7DF] transition-colors hover:border-[var(--accent-sage)]"
      >
        <div className="lg:col-span-6">
          <EditorialImage
            src={leadBedtime.coverImage}
            alt={leadBedtime.coverAlt}
            titleFallback={leadBedtime.title}
            aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[220px]"
          />
        </div>
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#B3B7AD] tabular-nums">
              <span className="text-[#C9DFCD] font-medium">{leadBedtime.columnName}</span>
              <span aria-hidden="true">·</span>
              <span>{formatReadMinutes(leadBedtime.readMinutes)}</span>
            </div>
            <h3 className="mt-3 font-editorial text-xl sm:text-2xl font-semibold text-[#F6F3EC] leading-snug group-hover:text-[#C9DFCD] transition-colors">
              {leadBedtime.title}
            </h3>
            <p className="mt-3 text-sm text-[#D1D4CA] leading-[1.75]">
              {leadBedtime.subtitle}
            </p>
            <p className="mt-2.5 text-sm text-[#9DA398] leading-relaxed line-clamp-2">
              {leadBedtime.excerpt}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#B3B7AD] tabular-nums">
            <span>
              文 / {leadBedtime.author} · {formatChineseDate(leadBedtime.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#C9DFCD]">
              <span>睡前读一读</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>

      {moreBedtime.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {moreBedtime.map((article) => (
            <ArticleCard key={article.id} article={article} variant="bedtime" />
          ))}
        </div>
      )}
    </section>
  );
}
