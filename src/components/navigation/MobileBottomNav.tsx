import { Compass, Heart, Home, NotebookPen, Search } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const MOBILE_TABS = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/columns', label: '栏目', icon: Compass, end: false },
  { to: '/diary', label: '日记', icon: NotebookPen, end: false },
  { to: '/pet', label: '萌宠', icon: Heart, end: false },
  { to: '/search', label: '搜索', icon: Search, end: false },
];

export function MobileBottomNav() {
  const location = useLocation();

  return (
    <nav
      aria-label="移动端底部导航"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-canvas)]/95 backdrop-blur-md border-t border-[var(--border-hairline)] pb-safe"
    >
      <div className="grid grid-cols-5 h-[58px] px-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isExactCurrent = location.pathname === tab.to;

          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              onClick={(e) => {
                if (isExactCurrent) {
                  e.preventDefault();
                }
              }}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors duration-150 active:scale-95 ${
                  isActive
                    ? 'text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`inline-flex items-center justify-center rounded-full px-3.5 py-0.5 transition-colors duration-150 ${
                      isActive ? 'bg-[var(--accent-sage-soft)]' : 'bg-transparent'
                    }`}
                  >
                    <Icon
                      className="w-[19px] h-[19px]"
                      strokeWidth={isActive ? 2.15 : 1.7}
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] leading-none whitespace-nowrap ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
