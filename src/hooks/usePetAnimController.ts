import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deriveFoxMoodProfile,
  FoxIdleCue,
  FoxMoodProfile,
  getInteractionPriority,
  pickAutonomousIdleCue,
  pickRandomInRange,
} from '../components/pet/fox/foxAnimations';
import { PetAttributes, PetStageLevel } from '../types';
import {
  PET_ANIM_DURATIONS_MS,
  PetAnimState,
  PetFeedPropType,
  PetLookTarget,
  PetPlayPropType,
} from '../types/petAnimation';

interface UsePetAnimControllerOptions {
  /** External pause flag (e.g., when floating companion is collapsed) */
  paused?: boolean;
  /** Default sleep state (e.g., resting mode) */
  initialSleeping?: boolean;
  /** Real pet attributes used only for visual emotion cues */
  attributes?: PetAttributes | null;
  /** Current growth stage for tracking evolve morph transitions */
  currentStage?: PetStageLevel;
}

export interface TriggerAnimOptions {
  foodProp?: PetFeedPropType;
  toyProp?: PetPlayPropType;
  lookAt?: PetLookTarget;
  /** Optional custom duration override in ms */
  durationMs?: number;
  /** Previous stage level for before -> after evolve animation */
  fromStage?: PetStageLevel;
}

export function resolveFeedProp(foodIdOrCode?: string): PetFeedPropType {
  if (!foodIdOrCode) return 'tea_biscuit';
  if (foodIdOrCode.includes('milk')) return 'warm_milk';
  if (foodIdOrCode.includes('bento')) return 'bamboo_bento';
  return 'tea_biscuit';
}

export function resolvePlayProp(toyIdOrCode?: string): PetPlayPropType {
  if (!toyIdOrCode) return 'paper_ball';
  if (toyIdOrCode.includes('yarn')) return 'yarn_ball';
  if (toyIdOrCode.includes('bell')) return 'ceramic_bell';
  return 'paper_ball';
}

export function usePetAnimController(options: UsePetAnimControllerOptions = {}) {
  const { paused = false, initialSleeping = false, attributes, currentStage = 1 } = options;
  const reducedMotion = Boolean(useReducedMotion());

  const [animState, setAnimState] = useState<PetAnimState>(
    initialSleeping ? 'sleep' : 'idle'
  );
  const [animTick, setAnimTick] = useState(0);
  const [isSleeping, setIsSleeping] = useState(initialSleeping);
  const [isBlinking, setIsBlinking] = useState(false);
  const [autonomousCue, setAutonomousCue] = useState<FoxIdleCue>('none');
  const [lookTarget, setLookTarget] = useState<PetLookTarget>({ x: 0, y: 0 });
  const [activeFood, setActiveFood] = useState<PetFeedPropType>('tea_biscuit');
  const [activeToy, setActiveToy] = useState<PetPlayPropType>('yarn_ball');
  const [evolveFromStage, setEvolveFromStage] = useState<PetStageLevel | undefined>(undefined);
  const [recentLevelUp, setRecentLevelUp] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const moodProfile: FoxMoodProfile = useMemo(
    () => deriveFoxMoodProfile(attributes),
    [attributes]
  );

  const actionTimerRef = useRef<number | null>(null);
  const followUpTimerRef = useRef<number | null>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const blinkCloseTimerRef = useRef<number | null>(null);
  const autonomousTimerRef = useRef<number | null>(null);
  const autonomousEndTimerRef = useRef<number | null>(null);
  const lookTimeoutRef = useRef<number | null>(null);
  const recentLevelTimerRef = useRef<number | null>(null);

  const isSleepingRef = useRef(isSleeping);
  isSleepingRef.current = isSleeping;

  const animStateRef = useRef(animState);
  animStateRef.current = animState;

  const prevStageRef = useRef<PetStageLevel>(currentStage);
  useEffect(() => {
    if (animState !== 'evolve') {
      prevStageRef.current = currentStage;
    }
  }, [currentStage, animState]);

  const clearActionTimers = useCallback(() => {
    if (actionTimerRef.current) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    if (followUpTimerRef.current) {
      window.clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
    }
  }, []);

  const clearAutonomousTimers = useCallback(() => {
    if (autonomousTimerRef.current) {
      window.clearTimeout(autonomousTimerRef.current);
      autonomousTimerRef.current = null;
    }
    if (autonomousEndTimerRef.current) {
      window.clearTimeout(autonomousEndTimerRef.current);
      autonomousEndTimerRef.current = null;
    }
  }, []);

  // Track page visibility so background tabs pause idle, blink, and autonomous loops
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      setIsPageHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const isPaused = paused || isPageHidden;

  // Natural randomized blink loop tuned by mood/fatigue
  useEffect(() => {
    const clearBlinkTimers = () => {
      if (blinkTimerRef.current) {
        window.clearTimeout(blinkTimerRef.current);
        blinkTimerRef.current = null;
      }
      if (blinkCloseTimerRef.current) {
        window.clearTimeout(blinkCloseTimerRef.current);
        blinkCloseTimerRef.current = null;
      }
    };

    if (
      isPaused ||
      reducedMotion ||
      isSleeping ||
      (animState !== 'idle' && animState !== 'look' && animState !== 'accompany')
    ) {
      clearBlinkTimers();
      setIsBlinking(false);
      return;
    }

    let cancelled = false;
    const scheduleNextBlink = () => {
      const [minMs, maxMs] = moodProfile.blinkIntervalRangeMs;
      const waitMs = pickRandomInRange(minMs, maxMs);
      blinkTimerRef.current = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        const blinkCloseDuration = animStateRef.current === 'accompany' ? 220 : 160;
        blinkCloseTimerRef.current = window.setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);
          scheduleNextBlink();
        }, blinkCloseDuration);
      }, waitMs);
    };

    scheduleNextBlink();
    return () => {
      cancelled = true;
      clearBlinkTimers();
    };
  }, [animState, isPaused, isSleeping, reducedMotion, moodProfile]);

  // Emotion-driven autonomous idle micro-behaviors (non-mechanical randomized intervals)
  useEffect(() => {
    if (isPaused || reducedMotion || isSleeping || animState !== 'idle') {
      clearAutonomousTimers();
      setAutonomousCue('none');
      return;
    }

    let cancelled = false;
    const scheduleNextCue = () => {
      const [minMs, maxMs] = moodProfile.idleCueIntervalRangeMs;
      const waitMs = pickRandomInRange(minMs, maxMs);

      autonomousTimerRef.current = window.setTimeout(() => {
        if (cancelled || animStateRef.current !== 'idle') return;
        const picked = pickAutonomousIdleCue(moodProfile);
        setAutonomousCue(picked.cue);
        if (picked.gaze) {
          setLookTarget(picked.gaze);
        }

        autonomousEndTimerRef.current = window.setTimeout(() => {
          if (cancelled) return;
          setAutonomousCue('none');
          if (picked.gaze && animStateRef.current === 'idle') {
            setLookTarget({ x: 0, y: 0 });
          }
          scheduleNextCue();
        }, picked.durationMs);
      }, waitMs);
    };

    scheduleNextCue();
    return () => {
      cancelled = true;
      clearAutonomousTimers();
    };
  }, [animState, isPaused, isSleeping, reducedMotion, moodProfile, clearAutonomousTimers]);

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      clearActionTimers();
      clearAutonomousTimers();
      if (lookTimeoutRef.current) window.clearTimeout(lookTimeoutRef.current);
      if (recentLevelTimerRef.current) window.clearTimeout(recentLevelTimerRef.current);
    };
  }, [clearActionTimers, clearAutonomousTimers]);

  const settleToBase = useCallback(() => {
    setAutonomousCue('none');
    setEvolveFromStage(undefined);
    setAnimState(isSleepingRef.current ? 'sleep' : 'idle');
    setLookTarget({ x: 0, y: 0 });
  }, []);

  const triggerAnim = useCallback(
    (
      nextState: Exclude<PetAnimState, 'idle' | 'blink' | 'look' | 'sleep'>,
      opts?: TriggerAnimOptions
    ) => {
      // Respect animation priority unless an equally important or higher interaction overrides
      const currentPriority = getInteractionPriority(animStateRef.current);
      const nextPriority = getInteractionPriority(nextState);
      if (
        currentPriority > nextPriority &&
        animStateRef.current !== 'idle' &&
        animStateRef.current !== 'sleep'
      ) {
        return;
      }

      clearActionTimers();
      clearAutonomousTimers();
      setAutonomousCue('none');
      setIsSleeping(false);
      isSleepingRef.current = false;

      if (opts?.foodProp) setActiveFood(opts.foodProp);
      if (opts?.toyProp) setActiveToy(opts.toyProp);
      if (opts?.lookAt) setLookTarget(opts.lookAt);

      if (nextState === 'evolve') {
        setEvolveFromStage(
          opts?.fromStage ?? (prevStageRef.current < currentStage ? prevStageRef.current : Math.max(1, currentStage - 1) as PetStageLevel)
        );
      } else {
        setEvolveFromStage(undefined);
      }

      if (nextState === 'levelUp') {
        setRecentLevelUp(true);
        if (recentLevelTimerRef.current) window.clearTimeout(recentLevelTimerRef.current);
        recentLevelTimerRef.current = window.setTimeout(() => {
          setRecentLevelUp(false);
        }, 7000);
      }

      setAnimState(nextState);
      setAnimTick((t) => t + 1);

      const baseDuration = opts?.durationMs ?? PET_ANIM_DURATIONS_MS[nextState];
      const effectiveDuration = reducedMotion ? Math.min(450, baseDuration) : baseDuration;

      actionTimerRef.current = window.setTimeout(() => {
        actionTimerRef.current = null;
        if (nextState === 'levelUp') {
          // Stay briefly happy after level up before settling back to idle
          setAnimState('happy');
          setAnimTick((t) => t + 1);
          actionTimerRef.current = window.setTimeout(() => {
            actionTimerRef.current = null;
            settleToBase();
          }, reducedMotion ? 200 : 1000);
          return;
        }
        settleToBase();
      }, effectiveDuration);
    },
    [clearActionTimers, clearAutonomousTimers, currentStage, reducedMotion, settleToBase]
  );

  /**
   * Queue levelUp or evolve celebration smoothly after an interaction settles.
   */
  const scheduleCelebration = useCallback(
    (
      celebration: 'levelUp' | 'evolve',
      delayMs = 750,
      fromStage?: PetStageLevel
    ) => {
      if (followUpTimerRef.current) {
        window.clearTimeout(followUpTimerRef.current);
      }
      followUpTimerRef.current = window.setTimeout(() => {
        followUpTimerRef.current = null;
        triggerAnim(celebration, { fromStage });
      }, reducedMotion ? 140 : delayMs);
    },
    [reducedMotion, triggerAnim]
  );

  const cancelToIdle = useCallback(() => {
    clearActionTimers();
    settleToBase();
  }, [clearActionTimers, settleToBase]);

  const toggleSleep = useCallback(
    (force?: boolean) => {
      clearActionTimers();
      clearAutonomousTimers();
      setAutonomousCue('none');
      setIsSleeping((prev) => {
        const next = typeof force === 'boolean' ? force : !prev;
        isSleepingRef.current = next;
        setAnimState(next ? 'sleep' : 'idle');
        if (!next) {
          setLookTarget({ x: 0, y: 0 });
        }
        return next;
      });
    },
    [clearActionTimers, clearAutonomousTimers]
  );

  const updateLookFromPointer = useCallback(
    (clientX: number, clientY: number, rect: DOMRect) => {
      if (isPaused || isSleepingRef.current) return;
      if (
        animStateRef.current !== 'idle' &&
        animStateRef.current !== 'look' &&
        animStateRef.current !== 'pet'
      ) {
        return;
      }

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (clientX - cx) / Math.max(1, rect.width / 2)));
      const ny = Math.max(-1, Math.min(1, (clientY - cy) / Math.max(1, rect.height / 2)));

      setAutonomousCue('none');
      setLookTarget({ x: Number(nx.toFixed(2)), y: Number(ny.toFixed(2)) });

      if (animStateRef.current === 'idle') {
        setAnimState('look');
      }

      if (lookTimeoutRef.current) window.clearTimeout(lookTimeoutRef.current);
      lookTimeoutRef.current = window.setTimeout(() => {
        setLookTarget({ x: 0, y: 0 });
        setAnimState((curr) => (curr === 'look' ? (isSleepingRef.current ? 'sleep' : 'idle') : curr));
      }, 1500);
    },
    [isPaused]
  );

  const clearLook = useCallback(() => {
    if (lookTimeoutRef.current) {
      window.clearTimeout(lookTimeoutRef.current);
      lookTimeoutRef.current = null;
    }
    setLookTarget({ x: 0, y: 0 });
    setAnimState((curr) => (curr === 'look' ? (isSleepingRef.current ? 'sleep' : 'idle') : curr));
  }, []);

  return {
    animState,
    animTick,
    isBlinking,
    isSleeping,
    isPaused,
    reducedMotion,
    lookTarget,
    activeFood,
    activeToy,
    autonomousCue,
    moodProfile,
    evolveFromStage,
    recentLevelUp,
    triggerAnim,
    scheduleCelebration,
    cancelToIdle,
    toggleSleep,
    updateLookFromPointer,
    clearLook,
  };
}
