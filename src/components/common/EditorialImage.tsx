import { BookOpen } from 'lucide-react';
import { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  titleFallback?: string;
  accentHex?: string;
  className?: string;
  aspectClassName?: string;
}

export function EditorialImage({
  src,
  alt,
  titleFallback,
  accentHex = '#526B58',
  className = '',
  aspectClassName = 'aspect-[4/3]',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col items-center justify-center p-6 text-center select-none ${aspectClassName} ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 22% 22%, ${accentHex}1F, transparent 62%)`,
        }}
      >
        <BookOpen
          className="w-6 h-6 mb-2 text-[var(--text-muted)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        {titleFallback && (
          <p className="font-editorial text-sm text-[var(--text-secondary)] line-clamp-2 max-w-[20ch]">
            {titleFallback}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[var(--bg-surface)] ${aspectClassName} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.025] ${
          loaded ? 'opacity-100' : 'opacity-85'
        }`}
      />
    </div>
  );
}
