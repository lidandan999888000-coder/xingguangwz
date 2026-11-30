export type PetAnimState =
  | 'idle'
  | 'blink'
  | 'look'
  | 'pet'
  | 'feed'
  | 'play'
  | 'accompany'
  | 'happy'
  | 'sleep'
  | 'levelUp'
  | 'evolve';

export interface PetLookTarget {
  /** Normalized horizontal gaze target (-1 left .. 1 right) */
  x: number;
  /** Normalized vertical gaze target (-1 up .. 1 down) */
  y: number;
}

export type PetFeedPropType = 'tea_biscuit' | 'warm_milk' | 'bamboo_bento';

export type PetPlayPropType = 'yarn_ball' | 'ceramic_bell' | 'paper_ball';

export const PET_ANIM_DURATIONS_MS: Record<
  Exclude<PetAnimState, 'idle' | 'blink' | 'look' | 'sleep'>,
  number
> = {
  pet: 1150,
  feed: 1850,
  play: 2400,
  accompany: 2100,
  happy: 1200,
  levelUp: 1650,
  evolve: 2600,
};
