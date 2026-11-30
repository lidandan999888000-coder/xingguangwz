import { Fan, Flower2, Heart, Lamp, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { PetInteractionType, PetSpeciesId, PetStageLevel } from '../../types';
import {
  PetAnimState,
  PetFeedPropType,
  PetLookTarget,
  PetPlayPropType,
} from '../../types/petAnimation';
import { FoxCharacter } from './fox/FoxCharacter';
import { FoxIdleCue, FoxMoodProfile } from './fox/foxAnimations';
import { PetReactionOverlay } from './PetReactionOverlay';

interface PetAvatarProps {
  imageUrl: string;
  name: string;
  stageLevel: PetStageLevel;
  previousStageLevel?: PetStageLevel;
  accentHex: string;
  speciesId?: PetSpeciesId;
  equippedDecorId?: string | null;
  reaction?: PetInteractionType | null;
  reactionTick?: number;
  animState?: PetAnimState;
  animTick?: number;
  isBlinking?: boolean;
  isPaused?: boolean;
  lookTarget?: PetLookTarget;
  autonomousCue?: FoxIdleCue;
  moodProfile?: FoxMoodProfile;
  activeFood?: PetFeedPropType;
  activeToy?: PetPlayPropType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'circle';
  showStageBadge?: boolean;
  showDecorBadge?: boolean;
}

const STAGE_LABEL: Record<PetStageLevel, string> = {
  1: '幼崽期',
  2: '幼年期',
  3: '少年期',
  4: '成年期',
  5: '觉醒期',
};

function renderDecorBadge(decorId?: string | null) {
  switch (decorId) {
    case 'decor-sage-wreath':
      return { label: '鼠尾草花环', Icon: Flower2 };
    case 'decor-amber-lamp':
      return { label: '琥珀小灯', Icon: Lamp };
    case 'decor-starlight-scarf':
      return { label: '星光围巾', Icon: Sparkles };
    case 'decor-bamboo-fan':
      return { label: '素面折扇', Icon: Fan };
    default:
      return null;
  }
}

export function PetAvatar({
  imageUrl,
  name,
  stageLevel,
  previousStageLevel,
  accentHex,
  speciesId,
  equippedDecorId,
  reaction,
  reactionTick = 0,
  animState,
  animTick = 0,
  isBlinking = false,
  isPaused = false,
  lookTarget = { x: 0, y: 0 },
  autonomousCue = 'none',
  moodProfile,
  activeFood,
  activeToy,
  size = 'lg',
  shape = 'rounded',
  showStageBadge,
  showDecorBadge,
}: PetAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());
  const decor = renderDecorBadge(equippedDecorId);

  const isFoxCharacter = speciesId === 'fox' || imageUrl.includes('pet_warm_fox');
  const resolvedAnimState: PetAnimState = animState ?? reaction ?? 'idle';
  const resolvedTick = animState ? animTick : reactionTick;

  const sizeClasses =
    size === 'xs'
      ? 'w-full h-full'
      : size === 'sm'
      ? shape === 'circle'
        ? 'w-16 h-16'
        : 'w-16 h-16 rounded-2xl'
      : size === 'md'
      ? shape === 'circle'
        ? 'w-28 h-28'
        : 'w-28 h-28 rounded-2xl'
      : shape === 'circle'
      ? 'w-44 h-44 sm:w-52 sm:h-52'
      : 'w-44 h-44 sm:w-52 sm:h-52 rounded-3xl';

  const shapeClass =
    shape === 'circle' ? 'rounded-full' : size === 'xs' ? 'rounded-[inherit]' : '';

  const fallbackAnimate = (() => {
    if (reducedMotion || isPaused) {
      return { y: 0, scale: 1 };
    }
    if (resolvedAnimState === 'pet' || resolvedAnimState === 'happy') {
      return { y: [0, -4, 0, -2, 0], scale: [1, 1.03, 0.99, 1.01, 1] };
    }
    if (resolvedAnimState === 'feed') {
      return { y: [0, 2, -2, 1, 0], scale: [1, 1.02, 0.99, 1] };
    }
    if (
      resolvedAnimState === 'play' ||
      resolvedAnimState === 'levelUp' ||
      resolvedAnimState === 'evolve'
    ) {
      return { y: [0, -7, 1, -4, 0], scale: [1, 1.04, 0.98, 1] };
    }
    if (resolvedAnimState === 'accompany') {
      return { y: [0, 2, 2, 0], scale: [1, 1.02, 1.02, 1] };
    }
    if (resolvedAnimState === 'sleep') {
      return { y: [1, 2, 1], scale: [1, 0.99, 1] };
    }
    return { y: [0, -1.5, 0], scale: [1, 1.01, 1] };
  })();

  const fallbackTransition =
    resolvedAnimState === 'idle' || resolvedAnimState === 'sleep'
      ? {
          duration: 3.6,
          repeat: reducedMotion || isPaused ? 0 : Infinity,
          ease: 'easeInOut' as const,
        }
      : { duration: 0.75, ease: 'easeInOut' as const };

  const displayStageBadge = showStageBadge ?? size === 'lg';
  const displayDecorBadge =
    showDecorBadge ?? (!isFoxCharacter && size !== 'sm' && size !== 'xs');

  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        size === 'xs' ? 'w-full h-full' : ''
      }`}
    >
      <div
        className={`relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] ${sizeClasses} ${shapeClass}`}
        style={{
          boxShadow:
            stageLevel >= 3
              ? `0 0 0 ${stageLevel >= 5 ? 3 : 2}px ${accentHex}38, var(--shadow-card)`
              : 'var(--shadow-card)',
        }}
      >
        {isFoxCharacter ? (
          <div
            className="w-full h-full flex items-center justify-center p-1"
            style={{
              background: `radial-gradient(circle at 50% 42%, ${accentHex}1A 0%, var(--bg-surface) 74%)`,
            }}
          >
            <FoxCharacter
              stageLevel={stageLevel}
              previousStageLevel={previousStageLevel}
              equippedDecorId={equippedDecorId}
              animState={resolvedAnimState}
              animTick={resolvedTick}
              isBlinking={isBlinking}
              isPaused={isPaused}
              reducedMotion={reducedMotion}
              lookTarget={lookTarget}
              autonomousCue={autonomousCue}
              moodProfile={moodProfile}
              activeFood={activeFood}
              activeToy={activeToy}
              accentHex={accentHex}
              compact={size === 'xs' || size === 'sm'}
            />
          </div>
        ) : (
          <motion.div
            key={`raster-${resolvedAnimState}-${resolvedTick}`}
            className="w-full h-full"
            animate={fallbackAnimate}
            transition={fallbackTransition}
          >
            {!imgError ? (
              <img
                src={imageUrl}
                alt={name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center text-xs text-[var(--text-secondary)]"
                style={{ backgroundColor: `${accentHex}1A` }}
              >
                <Heart className="w-6 h-6 mb-1" style={{ color: accentHex }} aria-hidden="true" />
                <span>{name}</span>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* For un-rigged raster species, use upgraded non-occluding reaction overlay */}
      {!isFoxCharacter && (
        <PetReactionOverlay
          reaction={resolvedAnimState}
          reactionTick={resolvedTick}
          accentHex={accentHex}
          compact={size === 'sm' || size === 'xs'}
        />
      )}

      {displayStageBadge && (
        <span className="absolute -top-2.5 left-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] shadow-xs">
          {STAGE_LABEL[stageLevel]}
        </span>
      )}

      {decor && displayDecorBadge && (
        <div
          title={`已佩戴：${decor.label}`}
          className="absolute -bottom-2 right-2 inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] shadow-xs"
        >
          <decor.Icon className="w-3 h-3" style={{ color: accentHex }} aria-hidden="true" />
          <span>{decor.label}</span>
        </div>
      )}
    </div>
  );
}
