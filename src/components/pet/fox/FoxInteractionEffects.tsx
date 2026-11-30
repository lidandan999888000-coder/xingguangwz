import { AnimatePresence, motion } from 'motion/react';
import { PetStageLevel } from '../../../types';
import { PetAnimState, PetLookTarget } from '../../../types/petAnimation';

interface FoxInteractionEffectsProps {
  animState: PetAnimState;
  animTick: number;
  stageLevel: PetStageLevel;
  lookTarget: PetLookTarget;
  accentHex: string;
  loopAllowed: boolean;
  reducedMotion: boolean;
  compact?: boolean;
}

export function FoxInteractionEffects({
  animState,
  animTick,
  stageLevel,
  lookTarget,
  accentHex,
  loopAllowed,
  reducedMotion,
  compact = false,
}: FoxInteractionEffectsProps) {
  const variant = animTick % 3;
  const isSleep = animState === 'sleep';
  const isPet = animState === 'pet';
  const isFeed = animState === 'feed';
  const isPlay = animState === 'play';
  const isAccompany = animState === 'accompany';
  const isHappy = animState === 'happy';
  const isLevelUp = animState === 'levelUp';
  const isEvolve = animState === 'evolve';

  const gazeX = Math.max(-1, Math.min(1, lookTarget.x));

  return (
    <g pointerEvents="none">
      {/* Stage 4-5 gentle morning-light fireflies (paused cleanly when collapsed/hidden) */}
      {stageLevel >= 4 && loopAllowed && !isSleep && (
        <>
          <motion.circle
            cx="38"
            cy="68"
            r={compact ? 2 : 2.5}
            fill="#E8BE67"
            animate={{ y: [0, -7, 0], opacity: [0.35, 0.85, 0.35] }}
            transition={{ duration: 3.3, repeat: Infinity, ease: 'easeInOut' }}
          />
          {stageLevel === 5 && (
            <motion.circle
              cx="162"
              cy="60"
              r={compact ? 2.2 : 2.8}
              fill="#97B892"
              animate={{ y: [0, -9, 0], opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 3.8, delay: 0.65, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </>
      )}

      {/* Calm Sleep Indicator (minimalist z bubbles outside face area) */}
      <AnimatePresence>
        {isSleep && loopAllowed && (
          <motion.g
            key="sleep-z-bubbles"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: [0, 0.85, 0], y: [4, -14, -22], x: [0, 5, 9] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
          >
            <text
              x="142"
              y="56"
              fontSize="13"
              fontWeight="600"
              fill="#7A8479"
              fontFamily="Georgia, serif"
            >
              z
            </text>
            {!compact && (
              <text
                x="152"
                y="45"
                fontSize="10"
                fontWeight="500"
                fill="#8D978C"
                fontFamily="Georgia, serif"
              >
                z
              </text>
            )}
          </motion.g>
        )}
      </AnimatePresence>

      {/* Pet: subtle touch warmth ring + non-occluding perimeter hearts */}
      <AnimatePresence>
        {isPet && !reducedMotion && (
          <motion.g key={`pet-fx-${animTick}`}>
            <motion.circle
              cx={100 + gazeX * 12}
              cy="52"
              r="11"
              fill="none"
              stroke={accentHex}
              strokeWidth="1.5"
              initial={{ opacity: 0, scale: 0.65 }}
              animate={{ opacity: [0, 0.72, 0], scale: [0.65, 1.35, 1.55] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              style={{ transformOrigin: `${100 + gazeX * 12}px 52px` }}
            />
            {/* Varied perimeter hearts above ears (never covering eyes/mouth) */}
            <motion.path
              d="M0 3 C0 1.2, 2.2 0, 3.8 1.5 C5.4 0, 7.6 1.2, 7.6 3 C7.6 5.2, 3.8 7.5, 3.8 7.5 C3.8 7.5, 0 5.2, 0 3 Z"
              fill="#E08174"
              initial={{
                x: variant === 0 ? 44 : variant === 1 ? 148 : 52,
                y: 44,
                opacity: 0,
                scale: 0.6,
              }}
              animate={{
                y: [44, 24, 16],
                opacity: [0, 0.9, 0],
                scale: [0.6, 1.15, 0.85],
              }}
              transition={{ duration: 1.0, ease: 'easeOut' }}
            />
            {!compact && (
              <motion.path
                d="M0 2.5 C0 1, 1.8 0, 3.2 1.2 C4.6 0, 6.4 1, 6.4 2.5 C6.4 4.4, 3.2 6.2, 3.2 6.2 C3.2 6.2, 0 4.4, 0 2.5 Z"
                fill="#E8A295"
                initial={{
                  x: variant === 1 ? 46 : 146,
                  y: 52,
                  opacity: 0,
                  scale: 0.5,
                }}
                animate={{
                  y: [52, 30, 22],
                  opacity: [0, 0.85, 0],
                  scale: [0.5, 1.05, 0.8],
                }}
                transition={{ duration: 0.95, delay: 0.14, ease: 'easeOut' }}
              />
            )}
          </motion.g>
        )}
      </AnimatePresence>

      {/* Feed: subtle crumb & satisfaction sparkles after bite */}
      <AnimatePresence>
        {isFeed && !reducedMotion && (
          <motion.g key={`feed-fx-${animTick}`}>
            <motion.circle
              cx={variant === 0 ? 136 : 142}
              cy="102"
              r="2.2"
              fill="#D9A35B"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 0.9, 0], y: [0, -10, -16], scale: [0.4, 1.1, 0.6] }}
              transition={{ duration: 0.9, delay: 0.85, ease: 'easeOut' }}
            />
            {!compact && (
              <motion.circle
                cx="62"
                cy="98"
                r="2"
                fill="#90AD89"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.8, 0], y: [0, -12, -18] }}
                transition={{ duration: 0.85, delay: 1.1, ease: 'easeOut' }}
              />
            )}
          </motion.g>
        )}
      </AnimatePresence>

      {/* Play / Happy: gentle starlight sparkles around upper perimeter */}
      <AnimatePresence>
        {(isPlay || isHappy) && !reducedMotion && (
          <motion.g key={`star-fx-${animTick}`}>
            <motion.path
              d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z"
              fill="#E3AE52"
              initial={{ x: variant === 0 ? 40 : 156, y: 48, opacity: 0, scale: 0.4 }}
              animate={{
                y: [48, 30, 22],
                opacity: [0, 0.95, 0],
                scale: [0.4, 1.1, 0.65],
                rotate: [0, 45],
              }}
              transition={{ duration: 1.05, delay: isPlay ? 0.45 : 0.1, ease: 'easeOut' }}
            />
            {!compact && (
              <motion.path
                d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z"
                fill="#7B9C77"
                initial={{ x: variant === 0 ? 156 : 42, y: 54, opacity: 0, scale: 0.4 }}
                animate={{
                  y: [54, 34, 24],
                  opacity: [0, 0.85, 0],
                  scale: [0.4, 1, 0.6],
                }}
                transition={{ duration: 0.95, delay: isPlay ? 0.75 : 0.2, ease: 'easeOut' }}
              />
            )}
          </motion.g>
        )}
      </AnimatePresence>

      {/* Accompany: soft warm perimeter pulse */}
      <AnimatePresence>
        {isAccompany && !reducedMotion && (
          <motion.ellipse
            key={`accompany-halo-${animTick}`}
            cx="100"
            cy="160"
            rx="46"
            ry="10"
            fill="none"
            stroke="#84A47D"
            strokeWidth="1.4"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: [0, 0.55, 0], scale: [0.85, 1.18, 1.26] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            style={{ transformOrigin: '100px 160px' }}
          />
        )}
      </AnimatePresence>

      {/* LevelUp & Evolve: ceremonial soft radiance & golden-sage rays */}
      <AnimatePresence>
        {(isLevelUp || isEvolve) && !reducedMotion && (
          <motion.g key={`celebration-fx-${animTick}`}>
            <motion.circle
              cx="100"
              cy="104"
              r="58"
              fill="none"
              stroke={isEvolve ? '#E3AE52' : '#7FA07A'}
              strokeWidth={isEvolve ? '2.2' : '1.6'}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0, 0.85, 0], scale: [0.7, 1.38, 1.5] }}
              exit={{ opacity: 0 }}
              transition={{ duration: isEvolve ? 2.1 : 1.4, ease: 'easeOut' }}
              style={{ transformOrigin: '100px 104px' }}
            />
            {[
              { x: 42, y: 44, delay: 0.15 },
              { x: 158, y: 48, delay: 0.3 },
              { x: 100, y: 24, delay: 0.45 },
            ].map((star, idx) => (
              <motion.path
                key={idx}
                d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z"
                fill={idx === 1 ? '#84A47D' : '#E8BE67'}
                initial={{ x: star.x, y: star.y + 10, opacity: 0, scale: 0.4 }}
                animate={{
                  y: [star.y + 10, star.y - 12],
                  opacity: [0, 0.95, 0],
                  scale: [0.4, 1.15, 0.6],
                }}
                transition={{ duration: 1.25, delay: star.delay, ease: 'easeOut' }}
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}
