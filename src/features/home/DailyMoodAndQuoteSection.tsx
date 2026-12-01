import { ArrowRight, Check, Copy, Feather } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UiButton, UiCard } from '../../components/ui';
import { usePersonalJournal } from '../../hooks/usePersonalJournal';
import { MOOD_OPTIONS } from '../../services/localJournalService';
import { DailyQuote } from '../../types';

interface DailyMoodAndQuoteSectionProps {
  quote: DailyQuote;
}

export function DailyMoodAndQuoteSection({ quote }: DailyMoodAndQuoteSectionProps) {
  const { todayMood, createDiaryEntry } = usePersonalJournal();
  const [quickNote, setQuickNote] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeMood = todayMood ?? 'calm';
  const activeMoodMeta = MOOD_OPTIONS.find((m) => m.key === activeMood) ?? MOOD_OPTIONS[0];

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNote.trim()) return;
    createDiaryEntry({
      title: `${activeMoodMeta.label}时刻的随手记`,
      content: quickNote.trim(),
      mood: activeMood,
      category: '晨间微光',
    });
    setQuickNote('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const handleCopyQuote = async () => {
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
    <section
      aria-labelledby="daily-quote-heading"
      className="py-10 sm:py-14 border-t border-[var(--border-hairline)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* 左侧：今日一句话微光随记（真实写入微光日记） */}
        <UiCard tone="apricot" padding="md" radius="lg" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-warm-brown)]">
              <Feather className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
              <span>今日一句话微光随记</span>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
              style={{ backgroundColor: activeMoodMeta.accentHex }}
            >
              心境：{activeMoodMeta.label}
            </span>
          </div>

          <form onSubmit={handleQuickSave} className="space-y-3">
            <label htmlFor="home-quick-diary-input" className="sr-only">
              写下今天的一句话小事或感受
            </label>
            <textarea
              id="home-quick-diary-input"
              rows={3}
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              placeholder="记下一句此刻的想法、遇见的小事，或对自己的温柔叮嘱..."
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/92 px-3.5 py-3 text-sm text-[var(--text-primary)] leading-relaxed placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-sage)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              {savedNotice ? (
                <Link
                  to="/diary"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>已存入微光日记，点此查看</span>
                </Link>
              ) : (
                <Link
                  to="/diary"
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                >
                  <span>打开完整日记本</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              )}

              <UiButton type="submit" size="sm" disabled={!quickNote.trim()}>
                存入日记
              </UiButton>
            </div>
          </form>
        </UiCard>

        {/* 右侧：无边框杂志风每日一句大字引文 */}
        <div className="lg:col-span-7 space-y-5 lg:pl-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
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

            <UiButton variant="secondary" size="sm" onClick={handleCopyQuote}>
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
            </UiButton>
          </div>

          <div className="flex items-start gap-3 sm:gap-5">
            <span
              aria-hidden="true"
              className="font-editorial text-5xl sm:text-6xl leading-none text-[var(--accent-warm)]/65 select-none shrink-0 -mt-2"
            >
              “
            </span>
            <blockquote className="font-editorial text-2xl sm:text-[28px] font-medium text-[var(--text-primary)] leading-[1.68]">
              {quote.quote}
            </blockquote>
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)]/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">—— {quote.source}</span>
            <span className="text-xs text-[var(--text-muted)]">{quote.editorNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
