import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../../components/common/EditorialImage';
import { UiLinkButton } from '../../components/ui';
import { ArticleItem } from '../../types';
import { formatChineseDate, formatReadMinutes } from '../../utils/format';

interface MorningBreakfastSectionProps {
  article: ArticleItem;
  extraMorningArticle?: ArticleItem;
  sideStories?: ArticleItem[];
}

export function MorningBreakfastSection({
  article,
  extraMorningArticle,
  sideStories = [],
}: MorningBreakfastSectionProps) {
  const editorialQueue = [
    ...(extraMorningArticle ? [extraMorningArticle] : []),
    ...sideStories.filter((item) => item.id !== article.id && item.id !== extraMorningArticle?.id),
  ].slice(0, 3);

  return (
    <section aria-labelledby="magazine-cover-heading" className="py-10 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs font-medium text-[var(--accent-warm)]">
            本期封面刊物 · 每日精神早餐
          </p>
          <h2
            id="magazine-cover-heading"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
          >
            今日晨读精选
          </h2>
        </div>

        <Link
          to="/columns"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap min-h-[40px]"
        >
          <span>进入十二栏目</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* 不对称杂志对开排版：左大图主推 + 右清爽分割线选读清单 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <article className="lg:col-span-7 group space-y-4">
          <Link
            to={`/articles/${article.id}`}
            className="block rounded-[26px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] card-editorial"
          >
            <EditorialImage
              src={article.coverImage}
              alt={article.coverAlt}
              titleFallback={article.title}
              aspectClassName="aspect-[16/10]"
            />
          </Link>

          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span className="font-medium text-[var(--accent-warm)]">封面主打</span>
              <span aria-hidden="true">·</span>
              <Link
                to={`/columns/${article.columnSlug}`}
                className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
              >
                {article.columnName}
              </Link>
              <span aria-hidden="true">·</span>
              <span>{formatReadMinutes(article.readMinutes)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatChineseDate(article.publishedAt)}</span>
            </div>

            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-[1.35]">
              <Link
                to={`/articles/${article.id}`}
                className="hover:text-[var(--accent-sage-ink)] dark:hover:text-[var(--accent-sage)] transition-colors"
              >
                {article.title}
              </Link>
            </h3>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.82]">
              {article.subtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-[var(--text-muted)]">文 / {article.author}</span>
              <UiLinkButton to={`/articles/${article.id}`} variant="secondary" size="sm">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                <span>阅读封面全文</span>
              </UiLinkButton>
            </div>
          </div>
        </article>

        {/* 右侧：杂志型分割线编辑精选清单（打破千篇一律的卡片盒子） */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="rounded-3xl bg-[var(--bg-apricot-soft)]/75 border border-[var(--border-hairline)] p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-warm-brown)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
              <span>编辑部今日陪读序言</span>
            </div>
            <p className="font-editorial text-base sm:text-lg text-[var(--text-primary)] leading-[1.7]">
              “{article.content[0] ?? article.excerpt}”
            </p>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {editorialQueue.map((item, idx) => (
              <Link
                key={item.id}
                to={`/articles/${item.id}`}
                className="group py-4 flex items-start justify-between gap-4 hover:bg-[var(--bg-surface)]/45 px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                    <span className="font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                      0{idx + 1}
                    </span>
                    <span>{item.columnName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatReadMinutes(item.readMinutes)}</span>
                  </div>
                  <h4 className="font-editorial text-base sm:text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] leading-snug line-clamp-2">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                    {item.subtitle}
                  </p>
                </div>

                {item.coverImage && (
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 rounded-xl object-cover shrink-0 border border-[var(--border-hairline)]"
                  />
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
