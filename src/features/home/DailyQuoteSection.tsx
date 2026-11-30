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
    <section aria-labelledby="daily-quote-heading" className="py-8">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-6 sm:px-10 py-8 sm:py-10">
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
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer min-h-[36px]"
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

        <blockquote className="mt-6 font-editorial text-xl sm:text-2xl font-medium text-[var(--text-primary)] leading-[1.65] max-w-3xl">
          “{quote.quote}”
        </blockquote>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
          <span>—— {quote.source}</span>
          <span className="text-xs text-[var(--text-muted)]">{quote.editorNote}</span>
        </div>
      </div>
    </section>
  );
}
