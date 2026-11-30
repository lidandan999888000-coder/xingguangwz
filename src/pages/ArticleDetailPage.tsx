import { ArrowLeft, Check, Moon, Share2, Sparkles, Sun, Type } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArticleCard } from '../components/cards/ArticleCard';
import { EditorialImage } from '../components/common/EditorialImage';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { useAsyncData } from '../hooks/useAsyncData';
import { useReadingPrefs } from '../hooks/useReadingPrefs';
import { useReadingReward } from '../hooks/useReadingReward';
import { useTheme } from '../hooks/useTheme';
import { articleService } from '../services/api';
import { formatChineseDate, formatReadMinutes } from '../utils/format';

export function ArticleDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { isDark, toggleTheme } = useTheme();
  const { fontSize, setFontSize } = useReadingPrefs();
  const [linkCopied, setLinkCopied] = useState(false);

  const articleQuery = useAsyncData(async () => {
    const res = await articleService.getArticleById(id);
    const article = res.data;
    const related = article
      ? (await articleService.getRelatedArticles(article.id, article.columnSlug, 3)).data
      : [];
    return {
      data: { article, related },
      isMock: true as const,
      sourceLabel: res.sourceLabel,
      timestamp: res.timestamp,
    };
  }, [id]);

  const article = articleQuery.data?.article;
  const related = articleQuery.data?.related ?? [];
  const readingReward = useReadingReward(article?.id, article?.title);

  const handleShareCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  };

  if (articleQuery.status === 'loading') {
    return <LoadingSkeleton variant="article" />;
  }

  if (articleQuery.status === 'error') {
    return (
      <div className="py-12">
        <ErrorState
          message={articleQuery.errorMessage ?? undefined}
          onRetry={articleQuery.retry}
        />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="py-12">
        <EmptyState
          title="没有找到这篇文章"
          description="文章可能已下线或链接有误，返回首页继续发现每日微光。"
          action={
            <Link
              to="/"
              className="rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px] inline-flex items-center"
            >
              回到首页
            </Link>
          }
        />
      </div>
    );
  }

  const bodyTextClass =
    fontSize === 'comfortable'
      ? 'text-[17px] sm:text-[18px] leading-[1.92]'
      : 'text-[16px] sm:text-[17px] leading-[1.86]';

  const sectionsToRender =
    article.sections && article.sections.length > 0
      ? article.sections
      : [{ paragraphs: article.content }];

  return (
    <article className="py-8 sm:py-12">
      {/* 顶部返回与阅读调节条 */}
      <div className="reading-measure mx-auto flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[var(--border-hairline)]">
        <Link
          to={`/columns/${article.columnSlug}`}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{article.columnName}</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setFontSize('standard')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[30px] ${
                fontSize === 'standard'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Type className="w-3 h-3" aria-hidden="true" />
              <span>标准</span>
            </button>
            <button
              type="button"
              onClick={() => setFontSize('comfortable')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[30px] ${
                fontSize === 'comfortable'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              大字
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer min-h-[34px] whitespace-nowrap"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
                <span>日间</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                <span>夜读</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 标题与作者元数据 */}
      <header className="reading-measure mx-auto pt-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
          <span className="font-medium text-[var(--accent-warm)]">
            {article.issueNumber}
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

        <h1 className="mt-4 font-editorial text-2xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-[1.35]">
          {article.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-[var(--text-secondary)] leading-[1.78]">
          {article.subtitle}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[var(--text-muted)] tabular-nums">
          <div>
            <span>文 / {article.author}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{formatChineseDate(article.publishedAt)}</span>
          </div>

          <button
            type="button"
            onClick={handleShareCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer min-h-[34px]"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                <span className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  已复制阅读链接
                </span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>分享文章</span>
              </>
            )}
          </button>
        </div>
      </header>

      {article.coverImage && (
        <figure className="max-w-4xl mx-auto mt-8">
          <div className="rounded-2xl overflow-hidden border border-[var(--border-hairline)] card-editorial">
            <EditorialImage
              src={article.coverImage}
              alt={article.coverAlt}
              titleFallback={article.title}
              aspectClassName="aspect-[16/9]"
            />
          </div>
          <figcaption className="mt-3 text-xs text-[var(--text-muted)] text-center">
            {article.coverAlt}
          </figcaption>
        </figure>
      )}

      {/* 正文阅读区：680px-740px 杂志舒适列宽 + 结构化小标题与金句 */}
      <div className={`reading-measure mx-auto mt-10 space-y-8 text-[var(--text-primary)] ${bodyTextClass}`}>
        {sectionsToRender.map((section, sectionIdx) => (
          <div key={sectionIdx} className="space-y-6">
            {section.heading && (
              <h2 className="pt-2 font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                {section.heading}
              </h2>
            )}

            {section.paragraphs.map((paragraph, pIdx) => {
              const isLeadParagraph = sectionIdx === 0 && pIdx === 0;
              return (
                <p
                  key={pIdx}
                  className={
                    isLeadParagraph
                      ? 'first-letter:font-editorial first-letter:text-4xl first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[var(--accent-sage-ink)] dark:first-letter:text-[var(--accent-sage)]'
                      : ''
                  }
                >
                  {paragraph}
                </p>
              );
            })}

            {/* 第一节后自然插入文章金句摘录 */}
            {sectionIdx === 0 && article.pullQuote && (
              <aside
                aria-label="文章摘录"
                className="my-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-6 py-6 sm:px-8"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="font-editorial text-3xl leading-none text-[var(--accent-warm)]/75 select-none shrink-0 -mt-1"
                  >
                    “
                  </span>
                  <p className="font-editorial text-lg sm:text-xl font-medium text-[var(--text-primary)] leading-[1.72]">
                    {article.pullQuote}
                  </p>
                </div>
              </aside>
            )}

            {/* 第二节后如有配图则插入文中插画 */}
            {sectionIdx === 1 && article.inlineImage && (
              <figure className="my-8">
                <div className="rounded-2xl overflow-hidden border border-[var(--border-hairline)]">
                  <EditorialImage
                    src={article.inlineImage}
                    alt={article.inlineImageCaption ?? article.title}
                    titleFallback={article.title}
                    aspectClassName="aspect-[16/10]"
                  />
                </div>
                {article.inlineImageCaption && (
                  <figcaption className="mt-2.5 text-xs text-[var(--text-muted)] text-center leading-relaxed">
                    {article.inlineImageCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        ))}
      </div>

      {/* 温柔结束语 */}
      {article.closingNote && (
        <div className="reading-measure mx-auto mt-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-5 py-4 text-sm text-[var(--text-secondary)] leading-relaxed">
          <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            今日小笺：
          </span>
          {article.closingNote}
        </div>
      )}

      {/* 文末阅读心光记录（防刷行为校验反馈） */}
      <div className="reading-measure mx-auto mt-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5 text-[var(--text-secondary)]">
          <Sparkles className="w-4 h-4 text-[var(--accent-sage)] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          {readingReward.rewardResult ? (
            <span className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] font-medium">
              {readingReward.rewardResult.message}
            </span>
          ) : readingReward.alreadyRewardedToday ? (
            <span>今日已点亮过本文阅读心光，感谢再次慢读。</span>
          ) : readingReward.submitting ? (
            <span>正在记录本次有效阅读...</span>
          ) : (
            <span className="tabular-nums">
              细读记光：{readingReward.activeSeconds}/{readingReward.requiredSeconds} 秒
              {readingReward.reachedDepth ? ' · 已读至后半段' : ' · 继续向下阅读即可点亮心光值'}
            </span>
          )}
        </div>

        <Link
          to="/pet"
          className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          查看心光萌宠
        </Link>
      </div>

      {/* 文末微光收尾 */}
      <div className="reading-measure mx-auto mt-8 pt-8 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
        <p className="font-editorial text-sm text-[var(--text-secondary)]">
          —— 每天一点光，照亮平凡生活。
        </p>
        <div className="flex items-center gap-4">
          <Link
            to={`/columns/${article.columnSlug}`}
            className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
          >
            回到{article.columnName}
          </Link>
          <Link
            to="/columns"
            className="text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
          >
            探索更多栏目
          </Link>
        </div>
      </div>

      {/* 延伸阅读 */}
      {related.length > 0 && (
        <section aria-labelledby="related-reading-heading" className="max-w-5xl mx-auto mt-16 pt-10 border-t border-[var(--border-hairline)]">
          <h2
            id="related-reading-heading"
            className="font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)] mb-6"
          >
            继续读一篇
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} variant="standard" />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
