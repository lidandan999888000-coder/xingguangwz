import { Link } from 'react-router-dom';
import { MOCK_DATA_NOTICE } from '../services/api';

export function AboutPage() {
  return (
    <div className="py-8 sm:py-12 max-w-3xl mx-auto space-y-8">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
          品牌刊物说明
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          关于「心光日记」
        </h1>
        <p className="mt-2 font-editorial text-lg text-[var(--text-secondary)]">
          每天一点光，照亮平凡生活。
        </p>
      </header>

      <div className="space-y-5 text-sm sm:text-base text-[var(--text-secondary)] leading-[1.85]">
        <p>
          心光日记是一份专注于日常精神补给、温暖故事与轻阅读体验的中文原创内容网站。我们相信，真正陪伴普通人走过漫长日子的，不是宏大的口号，而是清晨的一句微光、雨天的一段故事，以及睡前十分钟安静的陪伴。
        </p>
        <p>
          在视觉与交互上，心光日记坚持「阅读体验优先于装饰」：采用低刺激的奶油白与暖米色纸感画布、鼠尾草绿品牌点缀，并内置深色护眼阅读模式，适配手机竖屏、平板与桌面宽屏浏览。
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
        <p className="font-medium text-[var(--text-primary)]">当前版本架构状态（V1.0）</p>
        <p>{MOCK_DATA_NOTICE}</p>
        <p>前端采用 React + TypeScript + Vite + Tailwind CSS + React Router 构建，所有数据请求已通过 services/api 接口层隔离。</p>
      </div>

      <div>
        <Link
          to="/"
          className="inline-flex items-center rounded-lg bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px]"
        >
          返回每日首页
        </Link>
      </div>
    </div>
  );
}
