import { ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UiSectionHeader } from '../../components/ui';
import { useTheme } from '../../hooks/useTheme';
import { ColumnCategory } from '../../types';

interface ColumnsDirectorySectionProps {
  columns: ColumnCategory[];
}

export function ColumnsDirectorySection({ columns }: ColumnsDirectorySectionProps) {
  const { isDark } = useTheme();
  const spotlightColumns = columns.slice(0, 4);
  const directoryColumns = columns;

  return (
    <section
      aria-labelledby="twelve-columns-heading"
      className="py-10 sm:py-12 border-t border-[var(--border-hairline)] space-y-7"
    >
      <UiSectionHeader
        kicker="内容版图"
        title="十二大内容栏目"
        titleId="twelve-columns-heading"
        description="从晨间微光到睡前故事，按此刻的心境挑选一栏安静读下去。"
        action={
          <Link
            to="/columns"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>查看全部栏目</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        }
      />

      {/* 第一层：4 个重点情绪栏目色彩展示窗 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {spotlightColumns.map((column, index) => {
          const accent = isDark ? column.theme.darkAccentHex : column.theme.accentHex;
          const softBg = isDark ? column.theme.darkSoftBgHex : column.theme.softBgHex;

          return (
            <Link
              key={column.id}
              to={`/columns/${column.slug}`}
              className="group relative overflow-hidden rounded-[24px] border border-[var(--border-hairline)] p-5 sm:p-6 min-h-[175px] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
              style={{
                backgroundColor: softBg,
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                <span className="font-semibold" style={{ color: accent }}>
                  0{index + 1} · {column.articleCount} 篇
                </span>
                <ChevronRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  style={{ color: accent }}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-5 space-y-1.5">
                <h3 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  {column.name}
                </h3>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  {column.subtitle}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed line-clamp-2 pt-0.5">
                  {column.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 第二层：12 栏目轻量索引目录条 */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/80 px-4 py-3 sm:px-6 sm:py-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-1.5">
          {directoryColumns.map((column, index) => {
            const accent = isDark ? column.theme.darkAccentHex : column.theme.accentHex;
            return (
              <Link
                key={column.id}
                to={`/columns/${column.slug}`}
                className="group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-[var(--bg-surface)] transition-colors min-h-[38px]"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: accent }}
                  />
                  <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] truncate">
                    {String(index + 1).padStart(2, '0')} {column.name}
                  </span>
                </span>
                <span className="text-[10px] text-[var(--text-muted)] tabular-nums shrink-0">
                  {column.articleCount}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
