export type PetSpeciesId =
  | 'fox'
  | 'bunny'
  | 'panda'
  | 'dragon'
  | 'cat'
  | 'corgi';

export type PetStageLevel = 1 | 2 | 3 | 4 | 5;

export type PetStageName = '幼崽' | '幼年' | '少年' | '成年' | '觉醒';

export type PetInteractionType = 'feed' | 'pet' | 'play' | 'accompany';

export type PetItemCategory = 'food' | 'toy' | 'decor';

export interface PetEvolutionStage {
  stageLevel: PetStageLevel;
  stageName: PetStageName;
  requiredExp: number;
  requiredCheckinDays: number;
  requiredIntimacy: number;
  titleReward: string;
  stageDescription: string;
  auraColorHex: string;
}

export interface PetSpecies {
  id: PetSpeciesId;
  name: string;
  personality: string;
  affinityColumnName: string;
  bio: string;
  imageUrl: string;
  themeColorHex: string;
  softBgHex: string;
  greetings: string[];
  stages: PetEvolutionStage[];
  isMock: true;
}

export interface PetAttributes {
  hunger: number; // 25 ~ 100，永不归零或惩罚
  mood: number; // 25 ~ 100
  intimacy: number; // 累计亲密度
  lastSyncedAt: string;
}

export interface UserPet {
  id: string;
  speciesId: PetSpeciesId;
  nickname: string;
  level: number;
  currentStage: PetStageLevel;
  totalExp: number;
  title: string;
  equippedDecorId: string | null;
  adoptedAt: string;
  attributes: PetAttributes;
  isMock: true;
}

export interface PetItem {
  id: string;
  code: string;
  name: string;
  category: PetItemCategory;
  description: string;
  hungerDelta: number;
  moodDelta: number;
  expBonus: number;
  costLightPoints: number;
  isMock: true;
}

export interface UserPetItem {
  itemId: string;
  quantity: number;
}

export interface PetDailyTask {
  code: 'daily_checkin' | 'read_1' | 'read_3' | 'pet_care';
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardLightPoints: number;
  rewardExp: number;
  rewardClaimed: boolean;
}

export interface PetGrowthLog {
  id: string;
  eventType: 'adopt' | 'read' | 'checkin' | 'interact' | 'level_up' | 'evolve' | 'decor';
  summary: string;
  createdAt: string;
}

export interface PetDailyQuota {
  date: string;
  feedExpCount: number;
  feedExpLimit: number;
  petExpCount: number;
  petExpLimit: number;
  playExpCount: number;
  playExpLimit: number;
  accompanyExpCount: number;
  accompanyExpLimit: number;
  readRewardCount: number;
  readRewardLimit: number;
  rewardedArticleIds: string[];
}

export interface PetDashboardState {
  pet: UserPet | null;
  speciesList: PetSpecies[];
  itemsCatalog: PetItem[];
  inventory: UserPetItem[];
  dailyTasks: PetDailyTask[];
  growthLogs: PetGrowthLog[];
  quota: PetDailyQuota;
  lightPoints: number;
  checkinDays: number;
  checkedInToday: boolean;
  isMock: true;
}

export interface PetActionFeedback {
  state: PetDashboardState;
  message: string;
  expGained: number;
  lightPointsGained: number;
  evolvedTo?: PetStageName;
  leveledUpTo?: number;
}
