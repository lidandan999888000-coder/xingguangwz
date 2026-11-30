interface UiProgressBarProps {
  value: number;
  max?: number;
  tone?: 'sage' | 'warm' | 'apricot';
  height?: 'sm' | 'md';
  label?: string;
  valueLabel?: string;
  className?: string;
}

const TRACK_FILL: Record<'sage' | 'warm' | 'apricot', string> = {
  sage: 'bg-[var(--accent-sage)]',
  warm: 'bg-[var(--accent-warm)]',
  apricot: 'bg-[#D69B66] dark:bg-[var(--accent-warm)]',
};

export function UiProgressBar({
  value,
  max = 100,
  tone = 'sage',
  height = 'md',
  label,
  valueLabel,
  className = '',
}: UiProgressBarProps) {
  const safeMax = Math.max(1, max);
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  const heightClass = height === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      {(label || valueLabel) && (
        <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
          {label && (
            <span className="font-medium text-[var(--text-primary)]">{label}</span>
          )}
          {valueLabel && (
            <span className="text-[var(--text-muted)]">{valueLabel}</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(safeMax, Math.max(0, value))}
        aria-label={label}
        className={`w-full rounded-full bg-[var(--bg-surface)] overflow-hidden ${heightClass}`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-out ${TRACK_FILL[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
