interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const textSize =
    size === 'lg'
      ? 'text-2xl sm:text-3xl'
      : size === 'sm'
      ? 'text-lg'
      : 'text-xl';

  return (
    <span
      className={`inline-flex items-center gap-2.5 font-editorial font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 ${textSize} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="w-5 h-5 shrink-0 text-[var(--accent-sage)]"
      >
        <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 2.5V5M12 19V21.5M4.5 12H2M22 12H19.5M6.34 6.34L4.57 4.57M19.43 19.43L17.66 17.66M17.66 6.34L19.43 4.57M4.57 19.43L6.34 17.66"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span>心光日记</span>
    </span>
  );
}
