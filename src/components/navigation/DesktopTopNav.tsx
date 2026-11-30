import { Shuffle } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';

interface DesktopTopNavProps {
  onOpenSurprise: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: '首页', end: true },
  { to: '/columns', label: '十二栏目', end: false },
  { to: '/pet', label: '心光萌宠', end: false },
  { to: '/topics', label: '精选专题', end: false },
  { to: '/search', label: '搜索', end: false },
];

export function DesktopTopNav({ onOpenSurprise }: DesktopTopNavProps) {
  return (
    <header className="hidden md:block sticky top-0 z-30 bg-[var(--bg-canvas)]/92 backdrop-blur-md border-b border-[var(--border-hairline)]">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          aria-label="心光日记首页"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-md"
        >
          <BrandLogo size="md" />
        </Link>

        <nav aria-label="主导航" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded ${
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
                      className="absolute left-0 right-0 -bottom-1 h-[1.5px] bg-[var(--accent-sage)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenSurprise}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-sage)]"
        >
          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>随机惊喜</span>
        </button>
      </div>
    </header>
  );
}
