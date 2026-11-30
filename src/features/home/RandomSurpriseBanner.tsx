import { Shuffle } from 'lucide-react';

interface RandomSurpriseBannerProps {
  onOpenSurprise: () => void;
}

export function RandomSurpriseBanner({ onOpenSurprise }: RandomSurpriseBannerProps) {
  return (
    <section aria-labelledby="random-surprise-heading" className="py-8 sm:py-10">
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--accent-sage-soft)]/85 px-6 sm:px-10 py-8 sm:py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            随机惊喜入口
          </p>
          <h2
            id="random-surprise-heading"
            className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
          >
            不知道此刻该读什么？
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            由编辑部随机为你抽选一篇不期而遇的好文章，或许正好能接住你今天的心情。
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSurprise}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-sage)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[48px]"
        >
          <Shuffle className="w-4 h-4" aria-hidden="true" />
          <span>抽取一篇惊喜文章</span>
        </button>
      </div>
    </section>
  );
}
