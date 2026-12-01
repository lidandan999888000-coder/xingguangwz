import { Coffee, Heart, Moon, Music, Sparkles, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { PetInteractionType } from '../../types';
import { PetAnimState, PetFeedPropType, PetPlayPropType } from '../../types/petAnimation';

interface PetReactionOverlayProps {
  reaction: PetAnimState | PetInteractionType | null;
  reactionTick: number;
  accentHex: string;
  activeFood?: PetFeedPropType;
  activeToy?: PetPlayPropType;
  compact?: boolean;
}

export function PetReactionOverlay({
  reaction,
  reactionTick,
  accentHex,
  activeFood,
  activeToy,
  compact = false,
}: PetReactionOverlayProps) {
  const reducedMotion = Boolean(useReducedMotion());

  if (!reaction || reaction === 'idle' || reaction === 'blink' || reactionTick === 0) {
    return null;
  }

  if (reaction === 'sleep') {
    return (
      <div className="pointer-events-none absolute -top-2 right-1 z-20 flex flex-col items-end">
        <motion.span
          animate={reducedMotion ? undefined : { y: [0, -6, 0], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex items-center gap-0.5 text-[11px] font-semibold tracking-wider text-[var(--accent-warm)]"
        >
          <Moon className="w-3 h-3" aria-hidden="true" />
          <span>Zzz</span>
        </motion.span>
      </div>
    );
  }

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      key={`${reaction}-${reactionTick}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
    >
      {/* 柔和地面接触光环 */}
      <span
        className="pet-halo-pulse absolute inset-1 rounded-3xl border-2"
        style={{ borderColor: `${accentHex}55` }}
      />

      {reaction === 'feed' && (
        <motion.span
          initial={{ opacity: 0, y: 8, scale: 0.7 }}
          animate={{ opacity: [0, 1, 1, 0], y: [8, -4, -10, -18], scale: [0.7, 1.05, 1, 0.85] }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-primary)] shadow-xs whitespace-nowrap"
        >
          <Coffee className="w-3 h-3 text-[var(--accent-warm)]" />
          <span>
            {activeFood === 'warm_milk'
              ? '热芋泥奶'
              : activeFood === 'bamboo_bento'
              ? '时令餐盒'
              : '桂花茶点'}
          </span>
        </motion.span>
      )}

      {reaction === 'play' && (
        <motion.span
          initial={{ opacity: 0, x: -10, y: 4, rotate: -15 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [-10, 6, -4, 8],
            y: [4, -14, -6, -22],
            rotate: [-15, 12, -8, 16],
          }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -top-2 right-0 inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-primary)] shadow-xs"
        >
          <Music className="w-3 h-3 text-[var(--accent-sage)]" />
          <span>{activeToy === 'ceramic_bell' ? '风铃叮咚' : '毛线球'}</span>
        </motion.span>
      )}

      {(reaction === 'pet' || reaction === 'happy' || reaction === 'accompany') && (
        <>
          <span
            className="pet-particle-left absolute left-1/4 top-1 inline-flex items-center justify-center"
            style={{ color: accentHex }}
          >
            <Heart className={compact ? 'w-3 h-3 fill-current' : 'w-3.5 h-3.5 fill-current'} />
          </span>
          <span
            className="pet-particle-center absolute left-1/2 -translate-x-1/2 -top-1 inline-flex items-center justify-center"
            style={{ color: accentHex }}
          >
            <Heart className={compact ? 'w-3.5 h-3.5 fill-current' : 'w-4 h-4 fill-current'} />
          </span>
          <span
            className="pet-particle-right absolute right-1/4 top-1 inline-flex items-center justify-center"
            style={{ color: accentHex }}
          >
            <Sparkles className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          </span>
        </>
      )}

      {(reaction === 'levelUp' || reaction === 'evolve') && (
        <>
          <span
            className="pet-particle-left absolute left-1/4 top-0 inline-flex items-center justify-center"
            style={{ color: '#D19352' }}
          >
            <Star className={compact ? 'w-3.5 h-3.5 fill-current' : 'w-4 h-4 fill-current'} />
          </span>
          <span
            className="pet-particle-center absolute left-1/2 -translate-x-1/2 -top-2 inline-flex items-center justify-center"
            style={{ color: accentHex }}
          >
            <Sparkles className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
          </span>
          <span
            className="pet-particle-right absolute right-1/4 top-0 inline-flex items-center justify-center"
            style={{ color: '#D19352' }}
          >
            <Star className={compact ? 'w-3.5 h-3.5 fill-current' : 'w-4 h-4 fill-current'} />
          </span>
        </>
      )}
    </div>
  );
}
