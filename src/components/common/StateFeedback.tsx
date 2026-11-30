import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react';
import React from 'react';

export function LoadingSkeleton({
  rows = 3,
  variant = 'cards',
}: {
  rows?: number;
  variant?: 'hero' | 'cards' | 'article';
}) {
  if (variant === 'hero') {
    return (
      <div
        aria-busy="true"
        aria-label="正在加载今日精选内容"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-8 animate-pulse"
      >
        <div className="lg:col-span-7 aspect-[16/9] rounded-xl bg-[var(--bg-surface)]" />
        <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
          <div className="h-3.5 w-28 rounded bg-[var(--bg-surface)]" />
          <div className="h-8 w-5/6 rounded bg-[var(--bg-surface)]" />
          <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
          <div className="h-4 w-4/5 rounded bg-[var(--bg-surface)]" />
          <div className="h-10 w-32 rounded-lg bg-[var(--bg-surface)] mt-2" />
        </div>
      </div>
    );
  }

  if (variant === 'article') {
    return (
      <div aria-busy="true" className="max-w-2xl mx-auto py-12 space-y-6 animate-pulse">
        <div className="h-4 w-32 rounded bg-[var(--bg-surface)]" />
        <div className="h-10 w-4/5 rounded bg-[var(--bg-surface)]" />
        <div className="h-64 w-full rounded-xl bg-[var(--bg-surface)]" />
        <div className="space-y-3 pt-4">
          <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
          <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
          <div className="h-4 w-5/6 rounded bg-[var(--bg-surface)]" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label="正在加载文章列表"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-5 space-y-4"
        >
          <div className="aspect-[4/3] w-full rounded-lg bg-[var(--bg-surface)]" />
          <div className="h-3.5 w-24 rounded bg-[var(--bg-surface)]" />
          <div className="h-6 w-4/5 rounded bg-[var(--bg-surface)]" />
          <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title = '这里暂时还没有文章',
  description = '换个关键词试试，或先看看其他温暖的栏目故事。',
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-muted)]">
        <BookOpen className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
      </div>
      <h3 className="font-editorial text-lg font-medium text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message = '内容加载遇到了一点小插曲，请稍后再试。',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center"
    >
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] text-[var(--status-error)]">
        <AlertCircle className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <p className="text-sm font-medium text-[var(--status-error)]">读取失败</p>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-md mx-auto">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors cursor-pointer min-h-[44px]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>重新加载</span>
        </button>
      )}
    </div>
  );
}
