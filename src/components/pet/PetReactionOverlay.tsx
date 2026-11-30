import { Cookie, Heart, Sparkles, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { PetAnimState } from '../../types/petAnimation';

interface PetReactionOverlayProps {
  reaction: PetAnimState | null;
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
  const reducedMotion = Boolean(useReducedMotion());

  if (
    !reaction ||
    reaction === 'idle' ||
    reaction === 'blink' ||
    reaction === 'look' ||
    reaction === 'sleep'
  ) {
    return null;
  }

  const iconSize = compact ? 'w-3 h-3' : 'w-4 h-4';
  const variant = reactionTick % 3;

  const renderParticleIcon = (slot: 0 | 1 | 2) => {
    switch (reaction) {
      case 'pet':
      case 'happy':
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
      case 'levelUp':
      case 'evolve':
        return slot === 1 ? (
          <Star
            className={`${iconSize} fill-[#E3AE52] text-[#E3AE52]`}
            aria-hidden="true"
          />
        ) : (
          <Sparkles className={`${iconSize} text-[#526B58]`} aria-hidden="true" />
        );
      default:
        return null;
    }
  };

  const leftOffset = variant === 0 ? 'left-2' : variant === 1 ? 'left-4' : 'left-1';
  const rightOffset = variant === 0 ? 'right-2' : variant === 1 ? 'right-1' : 'right-4';

  return (
    <div
      key={`${reaction}-${reactionTick}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible z-20"
    >
      {/* 扩散柔光环 */}
      {!reducedMotion && (
        <motion.span
          initial={{ opacity: 0.72, scale: 0.92 }}
          animate={{ opacity: 0, scale: reaction === 'evolve' ? 1.46 : 1.32 }}
          transition={{ duration: reaction === 'evolve' ? 1.2 : 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -inset-1 rounded-full border-2"
          style={{ borderColor: `${accentHex}88` }}
        />
      )}

      {/* 边缘微粒（避免遮挡宠物面部居中区域） */}
      {!reducedMotion && (
        <>
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.55 }}
            animate={{ opacity: [0, 1, 0], y: [4, -14, -26], x: [-2, -10] }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className={`absolute ${leftOffset} -top-1 drop-shadow-xs`}
          >
            {renderParticleIcon(0)}
          </motion.span>

          {!compact && (
            <motion.span
              initial={{ opacity: 0, y: 2, scale: 0.6 }}
              animate={{ opacity: [0, 1, 0], y: [2, -18, -32] }}
              transition={{ duration: 0.9, delay: 0.08, ease: 'easeOut' }}
              className="absolute left-1/2 -translate-x-1/2 -top-3 drop-shadow-xs"
            >
              {renderParticleIcon(1)}
            </motion.span>
          )}

          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.55 }}
            animate={{ opacity: [0, 1, 0], y: [4, -14, -26], x: [2, 10] }}
            transition={{ duration: 0.85, delay: 0.12, ease: 'easeOut' }}
            className={`absolute ${rightOffset} -top-1 drop-shadow-xs`}
          >
            {renderParticleIcon(2)}
          </motion.span>
        </>
      )}
    </div>
  );
}
