import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { DailyQuote } from '../../types';

interface DailyQuoteSectionProps {
  quote: DailyQuote;
}

export function DailyQuoteSection({ quote }: DailyQuoteSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const textToCopy = `「${quote.quote}」—— ${quote.source}（心光日记）`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="daily-quote-heading" className="py-6 sm:py-8">
      <div className="relative rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial px-6 sm:px-10 py-8 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
            <h2
              id="daily-quote-heading"
              className="font-sans font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]"
            >
              每日一句
            </h2>
            <span aria-hidden="true">·</span>
            <span>{quote.dateLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/45 transition-colors cursor-pointer min-h-[36px]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                <span className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  已复制摘录
                </span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>摘录句子</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6 flex items-start gap-3 sm:gap-5">
          <span
            aria-hidden="true"
            className="font-editorial text-4xl sm:text-5xl leading-none text-[var(--accent-warm)]/60 select-none shrink-0 -mt-1"
          >
            “
          </span>
          <blockquote className="font-editorial text-xl sm:text-[26px] font-medium text-[var(--text-primary)] leading-[1.68] max-w-3xl">
            {quote.quote}
          </blockquote>
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--border-hairline)]/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">—— {quote.source}</span>
          <span className="text-xs text-[var(--text-muted)]">{quote.editorNote}</span>
        </div>
      </div>
    </section>
  );
}
