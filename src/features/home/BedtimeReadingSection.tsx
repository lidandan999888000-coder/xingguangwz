import { ArrowRight, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { EditorialImage } from '../../components/common/EditorialImage';
import { UiButton, UiSectionHeader } from '../../components/ui';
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
      <UiSectionHeader
        kicker="夜间低噪专栏"
        title="睡前阅读"
        titleId="bedtime-reading-heading"
        description="关掉白天刺眼的喧闹，选一篇节奏柔和的故事陪你安心入眠。"
        action={
          <UiButton variant="secondary" size="sm" onClick={toggleTheme}>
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
          </UiButton>
        }
      />

      <Link
        to={`/articles/${leadBedtime.id}`}
        className="group card-editorial grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#374238] bg-[#232B24] text-[#EAE7DF] hover:border-[var(--accent-sage)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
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
            <p className="mt-3 text-sm text-[#D1D4CA] leading-[1.78]">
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
            <span className="inline-flex items-center gap-1 font-medium text-[#C9DFCD] whitespace-nowrap shrink-0">
              <span>睡前读一读</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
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
