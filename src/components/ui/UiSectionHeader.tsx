import React from 'react';

interface UiSectionHeaderProps {
  kicker?: string;
  kickerTone?: 'sage' | 'warm';
  title: string;
  titleId?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function UiSectionHeader({
  kicker,
  kickerTone = 'sage',
  title,
  titleId,
  description,
  action,
  className = '',
}: UiSectionHeaderProps) {
  const kickerColor =
    kickerTone === 'warm'
      ? 'text-[var(--accent-warm)]'
      : 'text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]';

  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-7 ${className}`.trim()}
    >
      <div className="max-w-2xl">
        {kicker && (
          <p className={`text-xs font-medium ${kickerColor}`}>{kicker}</p>
        )}
        <h2
          id={titleId}
          className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-snug"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
