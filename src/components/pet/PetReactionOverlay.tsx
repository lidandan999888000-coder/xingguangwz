import { Cookie, Heart, Sparkles, Star } from 'lucide-react';
import { PetInteractionType } from '../../types';

interface PetReactionOverlayProps {
  reaction: PetInteractionType | null;
  reactionTick?: number;
  accentHex?: string;
  compact?: boolean;
}

export function PetReactionOverlay({
  reaction,
  reactionTick = 0,
  accentHex = '#526B58',
  compact = false,
}: PetReactionOverlayProps) {
  if (!reaction) return null;

  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-4 h-4';

  const renderParticleIcon = (slot: 0 | 1 | 2) => {
    switch (reaction) {
      case 'pet':
        return (
          <Heart
            className={`${iconSize} fill-[#E07A70] text-[#E07A70]`}
            aria-hidden="true"
          />
        );
      case 'feed':
        return slot === 1 ? (
          <Cookie
            className={`${iconSize} text-[#C68B53] fill-[#F3D7B6]`}
            aria-hidden="true"
          />
        ) : (
          <Sparkles className={`${iconSize} text-[#D49B54]`} aria-hidden="true" />
        );
      case 'accompany':
        return slot === 1 ? (
          <Sparkles className={`${iconSize} text-[#D3A982]`} aria-hidden="true" />
        ) : (
          <Heart
            className={`${iconSize} fill-[var(--accent-sage)]/80 text-[var(--accent-sage)]`}
            aria-hidden="true"
          />
        );
      case 'play':
        return slot === 1 ? (
          <Star
            className={`${iconSize} fill-[#E3AE52] text-[#E3AE52]`}
            aria-hidden="true"
          />
        ) : (
          <Sparkles className={`${iconSize} text-[#526B58]`} aria-hidden="true" />
        );
    }
  };

  return (
    <div
      key={`${reaction}-${reactionTick}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible z-20"
    >
      {/* 扩散柔光环 */}
      <span
        className="pet-halo-pulse absolute -inset-1 rounded-full border-2"
        style={{ borderColor: `${accentHex}88` }}
      />

      {/* 三向漂浮微粒 */}
      <span className="pet-particle-left absolute left-1/4 top-1 drop-shadow-xs">
        {renderParticleIcon(0)}
      </span>
      <span className="pet-particle-center absolute left-1/2 -translate-x-1/2 -top-1 drop-shadow-xs">
        {renderParticleIcon(1)}
      </span>
      <span className="pet-particle-right absolute right-1/4 top-1.5 drop-shadow-xs">
        {renderParticleIcon(2)}
      </span>
    </div>
  );
}
