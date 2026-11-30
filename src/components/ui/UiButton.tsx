import React from 'react';
import { Link, LinkProps } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'apricot' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent-sage)] text-white hover:bg-[var(--accent-sage-hover)] border border-transparent shadow-xs',
  secondary:
    'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--accent-sage)]/55 hover:bg-[var(--bg-surface)]',
  soft:
    'bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] border border-[var(--accent-sage)]/25 hover:border-[var(--accent-sage)]/50',
  apricot:
    'bg-[var(--bg-apricot-soft)] text-[var(--text-primary)] border border-[var(--accent-apricot)] hover:border-[var(--accent-warm)]/60',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/80',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl min-h-[40px]',
  md: 'px-4.5 py-2.5 text-sm rounded-xl min-h-[44px]',
  lg: 'px-6 py-3 text-sm rounded-2xl min-h-[48px]',
};

export function getButtonClassName(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra = ''
): string {
  return `btn-tactile inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${extra}`.trim();
}

interface UiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function UiButton({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: UiButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClassName(variant, size, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

interface UiLinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function UiLinkButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: UiLinkButtonProps) {
  return (
    <Link className={getButtonClassName(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
