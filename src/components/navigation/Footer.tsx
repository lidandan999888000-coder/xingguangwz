import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { MOCK_DATA_NOTICE } from '../../services/api';
import { BrandLogo } from '../common/BrandLogo';
import { UiButton } from '../ui';

export function Footer() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 mt-20 pb-24 md:pb-12">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3.5">
            <BrandLogo size="md" />
            <p className="font-editorial text-lg text-[var(--text-primary)] pt-1">
              每天一点光，照亮平凡生活。
            </p>
            <p className="text-sm text-[var(--text-secondary)] leading-[1.8] max-w-sm">
              面向中文读者的温暖治愈系生活阅读刊物。慢下来，在清晨或睡前读一篇不喧哗的好文章。
            </p>
            <div className="pt-2">
              <UiButton variant="secondary" size="sm" onClick={toggleTheme} className="min-h-[44px]">
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
                    <span>切换至奶油日间模式</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                    <span>开启深色阅读模式</span>
                  </>
                )}
              </UiButton>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-muted)]">
              阅读导航
            </h3>
            <ul className="grid grid-cols-2 gap-y-1 gap-x-4 text-sm text-[var(--text-secondary)]">
              {[
                { to: '/', label: '每日首页' },
                { to: '/columns', label: '十二大栏目' },
                { to: '/diary', label: '微光日记' },
                { to: '/topics', label: '精选专题' },
                { to: '/pet', label: '心光萌宠' },
                { to: '/search', label: '全文检索' },
                { to: '/checkin', label: '阅读打卡' },
                { to: '/about', label: '关于心光日记' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center min-h-[38px] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-muted)]">
              版本与架构边界
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-[1.75]">
              {MOCK_DATA_NOTICE}
            </p>
            <div className="pt-1">
              <Link
                to="/admin"
                className="inline-flex items-center min-h-[36px] text-xs text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-primary)] transition-colors"
              >
                管理后台模块边界入口
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[var(--text-muted)]">
          <p>© 2026 心光日记 · 原创中文治愈阅读</p>
          <p>阅读体验优先于装饰 · 手机、平板与电脑全端适配</p>
        </div>
      </div>
    </footer>
  );
}
