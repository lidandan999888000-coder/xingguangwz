import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AdminBoundaryNotice() {
  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-6 sm:p-10">
      <div className="flex items-center gap-3 text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
        <ShieldAlert className="w-5 h-5" aria-hidden="true" />
        <span className="text-xs font-semibold tracking-wider">模块边界说明</span>
      </div>

      <h1 className="mt-3 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
        管理后台模块（V1.0 边界预留）
      </h1>

      <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
        根据「心光日记」分阶段研发规范，管理后台与用户端阅读网站在路由、布局及权限体系上保持严格隔离。
      </p>

      <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5 text-sm text-[var(--text-secondary)]">
        <p className="font-medium text-[var(--text-primary)]">后续阶段规划接入的能力包括：</p>
        <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm leading-relaxed">
          <li>Cloudflare Workers + Hono + D1 服务端身份鉴权与角色权限控制</li>
          <li>文章管理、AI 创作适配器工作流、自动质量检查与人工审核流程</li>
          <li>定时发布调度、图片素材与版权记录、操作审计日志</li>
        </ul>
      </div>

      <div className="mt-7">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>返回心光日记首页</span>
        </Link>
      </div>
    </div>
  );
}
