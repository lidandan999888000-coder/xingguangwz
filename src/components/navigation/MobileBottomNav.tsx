import { Compass, Heart, Home, Search } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const MOBILE_TABS = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/columns', label: '栏目', icon: Compass, end: false },
  { to: '/pet', label: '萌宠', icon: Heart, end: false },
  { to: '/search', label: '搜索', icon: Search, end: false },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="移动端底部导航"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-canvas)]/94 backdrop-blur-md border-t border-[var(--border-hairline)] pb-safe"
    >
      <div className="grid grid-cols-4 h-14">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center min-h-[44px] transition-colors ${
                  isActive
                    ? 'text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className="w-5 h-5"
                    strokeWidth={isActive ? 2.1 : 1.65}
                    aria-hidden="true"
                  />
                  <span className="mt-0.5 text-[11px] font-medium leading-none whitespace-nowrap">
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
