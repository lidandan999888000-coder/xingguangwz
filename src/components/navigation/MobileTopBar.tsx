import { CalendarCheck2, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { BrandLogo } from '../common/BrandLogo';

export function MobileTopBar() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="md:hidden sticky top-0 z-30 h-[54px] bg-[var(--bg-canvas)]/92 backdrop-blur-md border-b border-[var(--border-hairline)] px-4 flex items-center justify-between gap-2">
      <Link
        to="/"
        aria-label="心光日记首页"
        className="min-h-[44px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-md"
      >
        <BrandLogo size="sm" />
      </Link>

      <div className="flex items-center gap-1.5 shrink-0">
        <Link
          to="/checkin"
          aria-label="每日阅读打卡"
          className="min-h-[40px] inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
        >
          <CalendarCheck2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
          <span>打卡</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? '切换至奶油日间模式' : '切换至深色阅读模式'}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
              <span>日间</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4" aria-hidden="true" />
              <span>夜读</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
