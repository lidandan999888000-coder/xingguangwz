import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { ColumnCategory } from '../../types';

interface ColumnCardProps {
  column: ColumnCategory;
  index: number;
}

export function ColumnCard({ column, index }: ColumnCardProps) {
  const { isDark } = useTheme();
  const orderLabel = String(index + 1).padStart(2, '0');
  const accent = isDark ? column.theme.darkAccentHex : column.theme.accentHex;
  const softBg = isDark ? column.theme.darkSoftBgHex : column.theme.softBgHex;

  return (
    <Link
      to={`/columns/${column.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4 sm:p-5 transition-colors duration-150 hover:border-[var(--accent-sage)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] min-h-[124px]"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold tabular-nums shrink-0"
          style={{
            backgroundColor: softBg,
            color: accent,
          }}
        >
          {orderLabel}
        </span>
        <ChevronRight
          className="w-4 h-4 text-[var(--text-muted)] group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)] transition-transform duration-150"
          aria-hidden="true"
        />
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-editorial text-base sm:text-lg font-semibold text-[var(--text-primary)]">
            {column.name}
          </h3>
          <span className="text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap shrink-0">
            {column.articleCount} 篇
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-1">
          {column.subtitle}
        </p>
      </div>
    </Link>
  );
}
