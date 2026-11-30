import { PetAttributes, PetStageLevel } from '../../../types';
import { PetAnimState, PetLookTarget } from '../../../types/petAnimation';

export type FoxIdleCue =
  | 'none'
  | 'headTilt'
  | 'glanceLeft'
  | 'glanceRight'
  | 'earTwitch'
  | 'happyWag'
  | 'lookAtFood'
  | 'leanCloser';

export interface FoxMoodProfile {
  isCheerful: boolean;
  isHungry: boolean;
  isTired: boolean;
  isCloseBond: boolean;
  blinkIntervalRangeMs: [number, number];
  idleCueIntervalRangeMs: [number, number];
  idleBreathDurationSec: number;
  tailTempoSec: number;
}

export interface FoxStageSpec {
  stageLevel: PetStageLevel;
  stageLabel: string;
  /** Head scale relative to unified 200x200 rig */
  headScale: number;
  headOffsetY: number;
  /** Body proportions: cub is smaller/rounder; adult is poised */
  bodyScaleX: number;
  bodyScaleY: number;
  earScale: number;
  tailScale: number;
  pawScale: number;
  hasEarTufts: boolean;
  hasShoulderMarkings: boolean;
  hasForeheadCrest: boolean;
  hasSpiritHalo: boolean;
}

export const FOX_STAGE_SPECS: Record<PetStageLevel, FoxStageSpec> = {
  1: {
    stageLevel: 1,
    stageLabel: '幼崽期',
    headScale: 1.07,
    headOffsetY: 9,
    bodyScaleX: 0.86,
    bodyScaleY: 0.84,
    earScale: 0.88,
    tailScale: 0.78,
    pawScale: 0.9,
    hasEarTufts: false,
    hasShoulderMarkings: false,
    hasForeheadCrest: false,
    hasSpiritHalo: false,
  },
  2: {
    stageLevel: 2,
    stageLabel: '幼年期',
    headScale: 1.02,
    headOffsetY: 4,
    bodyScaleX: 0.94,
    bodyScaleY: 0.93,
    earScale: 0.96,
    tailScale: 0.92,
    pawScale: 0.95,
    hasEarTufts: false,
    hasShoulderMarkings: false,
    hasForeheadCrest: false,
    hasSpiritHalo: false,
  },
  3: {
    stageLevel: 3,
    stageLabel: '少年期',
    headScale: 0.99,
    headOffsetY: 0,
    bodyScaleX: 1.0,
    bodyScaleY: 1.0,
    earScale: 1.02,
    tailScale: 1.06,
    pawScale: 1.0,
    hasEarTufts: true,
    hasShoulderMarkings: false,
    hasForeheadCrest: false,
    hasSpiritHalo: false,
  },
  4: {
    stageLevel: 4,
    stageLabel: '成年期',
    headScale: 0.96,
    headOffsetY: -3,
    bodyScaleX: 1.02,
    bodyScaleY: 1.06,
    earScale: 1.06,
    tailScale: 1.14,
    pawScale: 1.02,
    hasEarTufts: true,
    hasShoulderMarkings: true,
    hasForeheadCrest: false,
    hasSpiritHalo: false,
  },
  5: {
    stageLevel: 5,
    stageLabel: '觉醒期',
    headScale: 0.96,
    headOffsetY: -4,
    bodyScaleX: 1.03,
    bodyScaleY: 1.08,
    earScale: 1.08,
    tailScale: 1.22,
    pawScale: 1.03,
    hasEarTufts: true,
    hasShoulderMarkings: true,
    hasForeheadCrest: true,
    hasSpiritHalo: true,
  },
};

const DEFAULT_ATTRIBUTES: PetAttributes = {
  hunger: 78,
  mood: 84,
  intimacy: 10,
  lastSyncedAt: '',
};

/**
 * Derive visual-only emotion profile from existing PetAttributes.
 * Does NOT modify thresholds or stored state.
 */
export function deriveFoxMoodProfile(attributes?: PetAttributes | null): FoxMoodProfile {
  const attr = attributes ?? DEFAULT_ATTRIBUTES;
  const isCheerful = attr.mood >= 75;
  const isHungry = attr.hunger <= 55;
  const isTired = attr.mood <= 45 || attr.hunger <= 40;
  const isCloseBond = attr.intimacy >= 80;

  return {
    isCheerful,
    isHungry,
    isTired,
    isCloseBond,
    blinkIntervalRangeMs: isTired ? [4200, 6800] : [3000, 5400],
    idleCueIntervalRangeMs: isTired ? [5200, 8400] : [3400, 6200],
    idleBreathDurationSec: isTired ? 4.2 : 3.2,
    tailTempoSec: isCheerful ? 2.4 : isTired ? 3.8 : 3.0,
  };
}

export function pickRandomInRange(min: number, max: number): number {
  return min + Math.round(Math.random() * (max - min));
}

export function pickAutonomousIdleCue(profile: FoxMoodProfile): {
  cue: FoxIdleCue;
  durationMs: number;
  gaze?: PetLookTarget;
} {
  const pool: Array<{
    cue: FoxIdleCue;
    weight: number;
    durationMs: number;
    gaze?: PetLookTarget;
  }> = [
    { cue: 'headTilt', weight: 2, durationMs: 1700 },
    { cue: 'earTwitch', weight: 2, durationMs: 1100 },
    { cue: 'glanceLeft', weight: 1.5, durationMs: 1600, gaze: { x: -0.68, y: -0.1 } },
    { cue: 'glanceRight', weight: 1.5, durationMs: 1600, gaze: { x: 0.68, y: -0.08 } },
  ];

  if (profile.isCheerful) {
    pool.push({ cue: 'happyWag', weight: 2.5, durationMs: 1650 });
  }
  if (profile.isHungry) {
    pool.push({
      cue: 'lookAtFood',
      weight: 2.8,
      durationMs: 1900,
      gaze: { x: 0.72, y: 0.35 },
    });
  }
  if (profile.isCloseBond) {
    pool.push({
      cue: 'leanCloser',
      weight: 2.2,
      durationMs: 1950,
      gaze: { x: 0, y: 0.14 },
    });
  }

  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * totalWeight;
  for (const item of pool) {
    cursor -= item.weight;
    if (cursor <= 0) {
      return { cue: item.cue, durationMs: item.durationMs, gaze: item.gaze };
    }
  }
  return { cue: 'headTilt', durationMs: 1600 };
}

export function getInteractionPriority(state: PetAnimState): number {
  switch (state) {
    case 'evolve':
      return 100;
    case 'levelUp':
      return 90;
    case 'feed':
    case 'play':
    case 'pet':
    case 'accompany':
    case 'happy':
      return 70;
    case 'sleep':
      return 40;
    case 'look':
      return 20;
    case 'blink':
    case 'idle':
    default:
      return 10;
  }
}
