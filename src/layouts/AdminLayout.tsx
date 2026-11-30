import { Outlet } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';

export function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <BrandLogo size="sm" />
          <span className="text-xs text-[var(--text-muted)]">
            独立后台布局边界 · V1.0 未启用业务鉴权
          </span>
        </div>
      </header>
      <main className="flex-1 px-4 sm:px-6 py-12">
        <Outlet />
      </main>
    </div>
  );
}
