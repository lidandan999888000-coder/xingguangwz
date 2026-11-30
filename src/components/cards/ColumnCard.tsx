import {
  BookOpen,
  ChevronRight,
  Coffee,
  Compass,
  Feather,
  Footprints,
  Lamp,
  Leaf,
  Moon,
  Smile,
  Sparkles,
  Sun,
  Train,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { ColumnCategory, ColumnSlug } from '../../types';

interface ColumnCardProps {
  column: ColumnCategory;
  index: number;
}

const COLUMN_ICON_MAP: Record<ColumnSlug, LucideIcon> = {
  'morning-glow': Sun,
  'human-warmth': Coffee,
  'daily-philosophy': Compass,
  'emotional-healing': Feather,
  'books-and-films': BookOpen,
  'bedtime-stories': Moon,
  'light-moment': Smile,
  'tiny-joys': Sparkles,
  'city-walk': Footprints,
  'seasons-solar': Leaf,
  'slow-journey': Train,
  'life-aesthetics': Lamp,
};

export function ColumnCard({ column, index }: ColumnCardProps) {
  const { isDark } = useTheme();
  const orderLabel = String(index + 1).padStart(2, '0');
  const accent = isDark ? column.theme.darkAccentHex : column.theme.accentHex;
  const softBg = isDark ? column.theme.darkSoftBgHex : column.theme.softBgHex;
  const Icon = COLUMN_ICON_MAP[column.slug] ?? BookOpen;

  return (
    <Link
      to={`/columns/${column.slug}`}
      className="group card-editorial flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4 sm:p-5 hover:border-[var(--accent-sage)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] min-h-[150px]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundColor: softBg,
              color: accent,
            }}
          >
            <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} aria-hidden="true" />
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
            {orderLabel}
          </span>
        </div>

        <ChevronRight
          className="w-4 h-4 text-[var(--text-muted)] group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)] transition-transform duration-150 mt-1"
          aria-hidden="true"
        />
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-editorial text-base sm:text-[17px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
            {column.name}
          </h3>
          <span className="text-[11px] text-[var(--text-muted)] tabular-nums whitespace-nowrap shrink-0">
            {column.articleCount} 篇
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-[var(--text-secondary)] line-clamp-1">
          {column.subtitle}
        </p>
        <p className="mt-1.5 text-[11px] text-[var(--text-muted)] leading-relaxed line-clamp-2">
          {column.description}
        </p>
      </div>
    </Link>
  );
}
