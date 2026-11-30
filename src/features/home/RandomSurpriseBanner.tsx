import { Shuffle } from 'lucide-react';
import { UiButton, UiCard } from '../../components/ui';

interface RandomSurpriseBannerProps {
  onOpenSurprise: () => void;
}

export function RandomSurpriseBanner({ onOpenSurprise }: RandomSurpriseBannerProps) {
  return (
    <section aria-labelledby="random-surprise-heading" className="py-8 sm:py-10">
      <UiCard
        tone="sage"
        padding="lg"
        radius="lg"
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-6"
      >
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

        <UiButton onClick={onOpenSurprise} variant="primary" size="lg">
          <Shuffle className="w-4 h-4" aria-hidden="true" />
          <span>抽取一篇惊喜文章</span>
        </UiButton>
      </UiCard>
    </section>
  );
}
