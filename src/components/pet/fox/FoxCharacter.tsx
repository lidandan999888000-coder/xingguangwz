import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PetStageLevel } from '../../../types';
import {
  PetAnimState,
  PetFeedPropType,
  PetLookTarget,
  PetPlayPropType,
} from '../../../types/petAnimation';
import {
  FOX_STAGE_SPECS,
  FoxIdleCue,
  FoxMoodProfile,
  deriveFoxMoodProfile,
} from './foxAnimations';
import { FoxInteractionEffects } from './FoxInteractionEffects';
import {
  FoxBody,
  FoxEars,
  FoxEyesAndEyelids,
  FoxFrontPaws,
  FoxHeadBase,
  FoxHeadDecorLayer,
  FoxHindLegs,
  FoxMouth,
  FoxPropDecorLayer,
  FoxSceneProps,
  FoxStageAura,
  FoxTail,
} from './FoxParts';

export interface FoxCharacterProps {
  stageLevel: PetStageLevel;
  previousStageLevel?: PetStageLevel;
  equippedDecorId?: string | null;
  animState: PetAnimState;
  animTick: number;
  isBlinking: boolean;
  isPaused: boolean;
  reducedMotion: boolean;
  lookTarget: PetLookTarget;
  autonomousCue?: FoxIdleCue;
  moodProfile?: FoxMoodProfile;
  activeFood?: PetFeedPropType;
  activeToy?: PetPlayPropType;
  accentHex?: string;
  compact?: boolean;
}

export function FoxCharacter({
  stageLevel,
  previousStageLevel,
  equippedDecorId,
  animState,
  animTick,
  isBlinking,
  isPaused,
  reducedMotion,
  lookTarget,
  autonomousCue = 'none',
  moodProfile,
  activeFood = 'tea_biscuit',
  activeToy = 'yarn_ball',
  accentHex = '#C27447',
  compact = false,
}: FoxCharacterProps) {
  const profile = moodProfile ?? deriveFoxMoodProfile();
  const loopAllowed = !isPaused && !reducedMotion;

  // Genuine before -> after morph stage tracking during evolve ceremony
  const [evolvePhase, setEvolvePhase] = useState<'before' | 'morph' | 'after'>('after');

  useEffect(() => {
    if (animState !== 'evolve' || reducedMotion) {
      setEvolvePhase('after');
      return;
    }

    setEvolvePhase('before');
    const t1 = window.setTimeout(() => setEvolvePhase('morph'), 620);
    const t2 = window.setTimeout(() => setEvolvePhase('after'), 1320);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [animState, animTick, reducedMotion]);

  const displayedStageLevel: PetStageLevel =
    animState === 'evolve' && evolvePhase === 'before' && previousStageLevel
      ? previousStageLevel
      : stageLevel;

  const spec = FOX_STAGE_SPECS[displayedStageLevel];

  const isPet = animState === 'pet';
  const isFeed = animState === 'feed';
  const isPlay = animState === 'play';
  const isAccompany = animState === 'accompany';
  const isHappy = animState === 'happy';
  const isSleep = animState === 'sleep';
  const isLevelUp = animState === 'levelUp';
  const isEvolve = animState === 'evolve';
  const isIdle = animState === 'idle' || animState === 'look';

  const gazeX = isPlay
    ? 0.45
    : isFeed
    ? 0.25
    : isSleep
    ? 0
    : Math.max(-1, Math.min(1, lookTarget.x));
  const gazeY = isFeed
    ? 0.48
    : isSleep
    ? 0.3
    : Math.max(-1, Math.min(1, lookTarget.y));

  // Torso / Root motion
  const bodyAnimate = (() => {
    if (reducedMotion || isPaused) {
      return { y: 0, scaleX: 1, scaleY: 1, rotate: 0, opacity: 1 };
    }
    if (isEvolve) {
      return {
        y: [0, 3, -10, -4, 0],
        scaleX: [1, 1.04, 0.96, 1.02, 1],
        scaleY: [1, 0.95, 1.06, 1.01, 1],
        rotate: 0,
        opacity: evolvePhase === 'morph' ? 0.65 : 1,
      };
    }
    if (isPet) {
      return {
        y: [0, 2, -2, 0, -1, 0],
        scaleX: [1, 1.03, 0.98, 1.02, 1],
        scaleY: [1, 0.97, 1.03, 0.98, 1],
        rotate: [0, gazeX * 3.5, -gazeX * 1.5, gazeX * 2, 0],
      };
    }
    if (isFeed) {
      return {
        y: [0, 2.5, 1, 2.8, 0.5, -2, 0],
        scaleX: [1, 1.02, 1.01, 1.02, 0.99, 1],
        scaleY: [1, 0.98, 0.99, 0.98, 1.02, 1],
        rotate: [0, 1.5, -1, 1, 0],
      };
    }
    if (isPlay) {
      return {
        y: [0, 3, -10, 2, -6, 0],
        scaleX: [1, 1.05, 0.95, 1.04, 0.97, 1],
        scaleY: [1, 0.94, 1.07, 0.95, 1.04, 1],
        rotate: [0, -3, 4, -3, 2, 0],
      };
    }
    if (isAccompany) {
      return {
        y: [0, 4, 4.5, 4, 0],
        scaleX: [1, 1.04, 1.04, 1.03, 1],
        scaleY: [1, 0.95, 0.95, 0.96, 1],
        rotate: [0, -3.5, -2.5, -3, 0],
      };
    }
    if (isHappy || isLevelUp) {
      return {
        y: [0, -9, 1, -6, 0],
        scaleX: [1, 0.96, 1.04, 0.98, 1],
        scaleY: [1, 1.06, 0.95, 1.03, 1],
        rotate: [0, -2, 2, -1, 0],
      };
    }
    if (isSleep) {
      return {
        y: [5, 5.8, 5],
        scaleX: [1.04, 1.055, 1.04],
        scaleY: [0.92, 0.905, 0.92],
        rotate: -1.5,
      };
    }
    if (isIdle && autonomousCue === 'leanCloser') {
      return { y: [0, 1.5, 1.5, 0], scaleX: 1.03, scaleY: 1.03, rotate: -2 };
    }
    return {
      y: [0, -1.6, 0],
      scaleX: [1, 1.012, 1],
      scaleY: [1, 0.988, 1],
      rotate: 0,
    };
  })();

  const bodyTransition = (() => {
    if (reducedMotion || isPaused) return { duration: 0.2 };
    if (isPet) return { duration: 1.05, ease: 'easeInOut' as const };
    if (isFeed) return { duration: 1.7, ease: 'easeInOut' as const };
    if (isPlay) return { duration: 2.1, ease: 'easeInOut' as const };
    if (isAccompany) return { duration: 2.0, ease: 'easeInOut' as const };
    if (isHappy || isLevelUp) return { duration: 1.15, ease: 'easeInOut' as const };
    if (isEvolve) return { duration: 2.4, ease: 'easeInOut' as const };
    if (isSleep) return { duration: 3.8, repeat: Infinity, ease: 'easeInOut' as const };
    if (autonomousCue === 'leanCloser') return { duration: 1.5, ease: 'easeInOut' as const };
    return {
      duration: profile.idleBreathDurationSec,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    };
  })();

  // Head motion (including autonomous headTilt / glance / lookAtFood)
  const headAnimate = (() => {
    if (reducedMotion || isPaused) {
      return { x: 0, y: 0, rotate: 0 };
    }
    if (isPet) {
      return {
        x: [0, gazeX * 4, gazeX * 3, 0],
        y: [0, 3.5, 4.5, 2, 0],
        rotate: [0, gazeX * 7 + 4, -5, 4, 0],
      };
    }
    if (isFeed) {
      return {
        x: [0, 2, 1, 2, 0],
        y: [0, 5.5, 3, 5.5, 2.5, -2, 0],
        rotate: [0, 5.5, 1, 5.5, 1, -2, 0],
      };
    }
    if (isPlay) {
      return {
        x: [0, -5, 6, -3, 4, 0],
        y: [0, -3, 2, -4, 1, 0],
        rotate: [0, -8, 8, -5, 4, 0],
      };
    }
    if (isAccompany) {
      return {
        x: [0, -4, -5, -4, 0],
        y: [0, 3, 3.5, 3, 0],
        rotate: [0, -7, -6, -7, 0],
      };
    }
    if (isHappy || isLevelUp || isEvolve) {
      return {
        x: 0,
        y: [0, -4, 0, -2, 0],
        rotate: [0, -4, 4, -2, 0],
      };
    }
    if (isSleep) {
      return {
        x: 0,
        y: [8, 9, 8],
        rotate: [-5, -4, -5],
      };
    }
    if (autonomousCue === 'headTilt') {
      return { x: 0, y: 1, rotate: -9 };
    }
    if (autonomousCue === 'leanCloser') {
      return { x: -2, y: 2, rotate: 4 };
    }
    if (autonomousCue === 'lookAtFood') {
      return { x: 3.5, y: 2.5, rotate: 6 };
    }
    return {
      x: gazeX * 3.5,
      y: gazeY * 2.5,
      rotate: gazeX * 5.5,
    };
  })();

  const headTransition = (() => {
    if (reducedMotion || isPaused) return { duration: 0.2 };
    if (isPet) return { duration: 1.05, ease: 'easeInOut' as const };
    if (isFeed) return { duration: 1.7, ease: 'easeInOut' as const };
    if (isPlay) return { duration: 2.1, ease: 'easeInOut' as const };
    if (isAccompany) return { duration: 2.0, ease: 'easeInOut' as const };
    if (isHappy || isLevelUp || isEvolve) return { duration: 1.2, ease: 'easeInOut' as const };
    if (isSleep) return { duration: 3.8, repeat: Infinity, ease: 'easeInOut' as const };
    return { type: 'spring' as const, stiffness: 200, damping: 18 };
  })();

  // Tail motion
  const tailAnimate = (() => {
    if (reducedMotion || isPaused) return { rotate: 0 };
    if (isPet || isHappy || isLevelUp || isEvolve) {
      return { rotate: [0, 15, -10, 16, -8, 10, 0] };
    }
    if (isPlay) return { rotate: [0, 16, -12, 18, -10, 0] };
    if (isFeed) return { rotate: [0, 9, -4, 10, -4, 0] };
    if (isAccompany) return { rotate: [0, 7, -3, 6, 0] };
    if (isSleep) return { rotate: [-12, -9, -12] };
    if (autonomousCue === 'happyWag') return { rotate: [0, 14, -9, 12, -6, 0] };
    return { rotate: [-4, 6, -4] };
  })();

  const tailTransition = (() => {
    if (reducedMotion || isPaused) return { duration: 0.2 };
    if (isPet || isHappy || isLevelUp || isEvolve) return { duration: 1.05, ease: 'easeInOut' as const };
    if (isPlay) return { duration: 1.5, ease: 'easeInOut' as const };
    if (isFeed) return { duration: 1.6, ease: 'easeInOut' as const };
    if (isAccompany) return { duration: 2.0, ease: 'easeInOut' as const };
    if (autonomousCue === 'happyWag') return { duration: 1.4, ease: 'easeInOut' as const };
    if (isSleep) return { duration: 4.5, repeat: Infinity, ease: 'easeInOut' as const };
    return { duration: profile.tailTempoSec, repeat: Infinity, ease: 'easeInOut' as const };
  })();

  // Ear motion
  const leftEarAnimate = (() => {
    if (reducedMotion || isPaused) return { rotate: 0 };
    if (isPet) return { rotate: [0, -10, -6, -12, 0] };
    if (isFeed) return { rotate: [0, -5, 4, -4, 2, 0] };
    if (isAccompany) return { rotate: [0, -8, -7, 0] };
    if (isPlay || isLevelUp || isEvolve) return { rotate: [0, 6, -4, 8, 0] };
    if (isSleep) return { rotate: -15 };
    if (autonomousCue === 'earTwitch') return { rotate: [0, -11, 2, -7, 0] };
    if (profile.isTired) return { rotate: -6 };
    return { rotate: [0, 0, -5, 0, 0] };
  })();

  const rightEarAnimate = (() => {
    if (reducedMotion || isPaused) return { rotate: 0 };
    if (isPet) return { rotate: [0, 10, 6, 12, 0] };
    if (isFeed) return { rotate: [0, 5, -4, 4, -2, 0] };
    if (isAccompany) return { rotate: [0, 8, 7, 0] };
    if (isPlay || isLevelUp || isEvolve) return { rotate: [0, -6, 4, -8, 0] };
    if (isSleep) return { rotate: 15 };
    if (autonomousCue === 'earTwitch') return { rotate: [0, 9, -2, 5, 0] };
    if (profile.isTired) return { rotate: 6 };
    return { rotate: [0, 4, 0, 0, 0] };
  })();

  const earTransition =
    autonomousCue === 'earTwitch'
      ? { duration: 0.75, ease: 'easeInOut' as const }
      : loopAllowed && isIdle
      ? { duration: 4.8, repeat: Infinity, ease: 'easeInOut' as const }
      : { duration: 0.75, ease: 'easeInOut' as const };

  // Front paws motion
  const frontLeftPawAnimate = (() => {
    if (reducedMotion || isPaused) return { y: 0, rotate: 0, x: 0 };
    if (isPlay) return { y: [0, -8, 2, -10, 0], x: [0, -5, 2, -4, 0], rotate: [0, -24, 10, -22, 0] };
    if (isLevelUp || isEvolve || isHappy) return { y: [0, -6, 0, -4, 0], rotate: [0, -15, 0, -10, 0] };
    if (isPet) return { y: [0, -2, 0], rotate: [0, -6, 0] };
    if (isSleep) return { y: 3, x: 2, rotate: 6 };
    return { y: [0, -0.8, 0], rotate: 0, x: 0 };
  })();

  const frontRightPawAnimate = (() => {
    if (reducedMotion || isPaused) return { y: 0, rotate: 0, x: 0 };
    if (isPlay) return { y: [0, 2, -11, 2, -5, 0], x: [0, 2, 6, 0, 3, 0], rotate: [0, 6, 26, -6, 14, 0] };
    if (isLevelUp || isEvolve || isHappy) return { y: [0, -6, 0, -4, 0], rotate: [0, 15, 0, 10, 0] };
    if (isPet) return { y: [0, -2, 0], rotate: [0, 6, 0] };
    if (isSleep) return { y: 3, x: -2, rotate: -6 };
    return { y: [0, -0.8, 0], rotate: 0, x: 0 };
  })();

  const eyeMode: 'open' | 'squint' | 'sleep' | 'relaxed' | 'surprise' = isSleep
    ? 'sleep'
    : isEvolve && evolvePhase === 'before'
    ? 'surprise'
    : isPet || isHappy || isLevelUp || isEvolve
    ? 'squint'
    : isAccompany || profile.isTired
    ? 'relaxed'
    : 'open';

  const blushOpacity =
    isPet || isHappy || isFeed || isLevelUp || isEvolve ? 0.72 : 0.34;
  const browOffsetY =
    isPlay || isLevelUp || isEvolve ? -1.5 : isPet || isAccompany ? 1 : 0;

  const auraGradientId = `foxWarmAura-${accentHex.replace('#', '')}`;

  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full select-none overflow-visible"
      role="img"
      aria-label={`暖心小狐狸（${spec.stageLabel}）2D 角色动画`}
    >
      <defs>
        <radialGradient id={auraGradientId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accentHex} stopOpacity="0.28" />
          <stop offset="65%" stopColor="#9DB895" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#9DB895" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="foxLampWarmGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5C675" stopOpacity="0.6" />
          <stop offset="60%" stopColor="#E6A954" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#E6A954" stopOpacity="0" />
        </radialGradient>
      </defs>

      <FoxStageAura
        spec={spec}
        animState={animState}
        loopAllowed={loopAllowed}
        accentHex={accentHex}
      />

      {/* Ground contact shadow */}
      <motion.ellipse
        cx="100"
        cy="167"
        rx={42 * spec.bodyScaleX}
        ry="7.5"
        fill="#3B2E22"
        fillOpacity="0.14"
        style={{ transformOrigin: '100px 167px' }}
        animate={
          isPlay || isHappy || isLevelUp || isEvolve
            ? { scaleX: [1, 0.82, 1.03, 0.88, 1], opacity: [0.14, 0.08, 0.16, 0.14] }
            : isSleep || isAccompany
            ? { scaleX: 1.08, opacity: 0.16 }
            : { scaleX: 1, opacity: 0.14 }
        }
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />

      {/* Side prop decors (Amber lamp / Bamboo fan) */}
      <FoxPropDecorLayer equippedDecorId={equippedDecorId} loopAllowed={loopAllowed} />

      {/* Main Articulated Body Root (grounded at 100, 158) */}
      <motion.g
        key={`fox-body-${animState}-${animTick}`}
        style={{ transformOrigin: '100px 158px' }}
        animate={bodyAnimate}
        transition={bodyTransition}
      >
        <FoxTail spec={spec} animate={tailAnimate} transition={tailTransition} />
        <FoxHindLegs spec={spec} />
        <FoxBody spec={spec} equippedDecorId={equippedDecorId} />
        <FoxFrontPaws
          spec={spec}
          leftAnimate={frontLeftPawAnimate}
          rightAnimate={frontRightPawAnimate}
        />

        {/* Head Hierarchy with Stage Proportions (Pivot 100, 108) */}
        <motion.g
          style={{ transformOrigin: '100px 108px' }}
          animate={headAnimate}
          transition={headTransition}
        >
          <g
            transform={`translate(100, ${92 + spec.headOffsetY}) scale(${spec.headScale}) translate(-100, -92)`}
          >
            <FoxEars
              spec={spec}
              leftAnimate={leftEarAnimate}
              rightAnimate={rightEarAnimate}
              transition={earTransition}
            />
            <FoxHeadBase spec={spec} blushOpacity={blushOpacity} />
            <FoxHeadDecorLayer equippedDecorId={equippedDecorId} />
            <FoxEyesAndEyelids
              eyeMode={eyeMode}
              gazeX={gazeX}
              gazeY={gazeY}
              isBlinking={isBlinking}
              browOffsetY={browOffsetY}
            />
            <FoxMouth
              animState={animState}
              reducedMotion={reducedMotion}
              loopAllowed={loopAllowed}
            />
          </g>
        </motion.g>
      </motion.g>

      {/* Food & Toy Interactive Props */}
      <FoxSceneProps
        animState={animState}
        animTick={animTick}
        activeFood={activeFood}
        activeToy={activeToy}
        reducedMotion={reducedMotion}
      />

      {/* Refined Non-Occluding Interaction Effects */}
      <FoxInteractionEffects
        animState={animState}
        animTick={animTick}
        stageLevel={displayedStageLevel}
        lookTarget={lookTarget}
        accentHex={accentHex}
        loopAllowed={loopAllowed}
        reducedMotion={reducedMotion}
        compact={compact}
      />
    </svg>
  );
}
