import { Compass, Heart, Home, Search } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const MOBILE_TABS = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/columns', label: '栏目', icon: Compass, end: false },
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
      <div className="grid grid-cols-4 h-14 px-1">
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
                `relative flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-all duration-150 active:scale-95 active:bg-[var(--accent-sage-soft)]/45 ${
                  isActive
                    ? 'text-[var(--accent-sage)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 h-[2px] w-5 rounded-full bg-[var(--accent-sage)]"
                    />
                  )}
                  <Icon
                    className="w-5 h-5 transition-transform duration-150"
                    strokeWidth={isActive ? 2.2 : 1.65}
                    aria-hidden="true"
                  />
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
