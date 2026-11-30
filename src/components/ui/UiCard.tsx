import React from 'react';

type CardTone = 'elevated' | 'soft' | 'apricot' | 'sage' | 'forest';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const TONE_CLASSES: Record<CardTone, string> = {
  elevated:
    'border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial',
  soft: 'border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80',
  apricot:
    'border border-[var(--border-hairline)] bg-[var(--bg-apricot-soft)]/70',
  sage: 'border border-[var(--accent-sage)]/25 bg-[var(--accent-sage-soft)]/60',
  forest: 'border border-[#374238] bg-[#232B24] text-[#EAE7DF] card-editorial',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-5 sm:p-7',
  lg: 'p-6 sm:p-9',
};

interface UiCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: CardPadding;
  radius?: 'md' | 'lg';
}

export function UiCard({
  tone = 'elevated',
  padding = 'md',
  radius = 'md',
  className = '',
  children,
  ...rest
}: UiCardProps) {
  const radiusClass = radius === 'lg' ? 'rounded-3xl' : 'rounded-2xl';
  return (
    <div
      className={`${radiusClass} ${TONE_CLASSES[tone]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
