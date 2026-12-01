import { CalendarCheck2, Moon, Shuffle, Sun } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { BrandLogo } from '../common/BrandLogo';
import { UiButton } from '../ui';

interface DesktopTopNavProps {
  onOpenSurprise: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: '首页', end: true },
  { to: '/columns', label: '十二栏目', end: false },
  { to: '/diary', label: '微光日记', end: false },
  { to: '/topics', label: '精选专题', end: false },
  { to: '/pet', label: '心光萌宠', end: false },
  { to: '/search', label: '搜索', end: false },
];

export function DesktopTopNav({ onOpenSurprise }: DesktopTopNavProps) {
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <header className="hidden md:block sticky top-0 z-30 bg-[var(--bg-canvas)]/92 backdrop-blur-md border-b border-[var(--border-hairline)]">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          aria-label="心光日记首页"
          onClick={(e) => {
            if (location.pathname === '/') e.preventDefault();
          }}
          className="shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-lg"
        >
          <BrandLogo size="md" />
        </Link>

        <nav aria-label="主导航" className="flex items-center gap-6 lg:gap-8">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={(e) => {
                if (location.pathname === item.to) e.preventDefault();
              }}
              className={({ isActive }) =>
                `relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded ${
                  isActive
                    ? 'text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[var(--accent-sage)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/checkin"
            className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <CalendarCheck2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
            <span>打卡</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? '切换至奶油日间模式' : '切换至深色阅读模式'}
            title={isDark ? '切换至奶油日间模式' : '切换至深色阅读模式'}
            className="btn-tactile inline-flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] w-10 h-10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 cursor-pointer shrink-0"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <UiButton onClick={onOpenSurprise} size="sm" className="min-h-[40px]">
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>随机惊喜</span>
          </UiButton>
        </div>
      </div>
    </header>
  );
}
