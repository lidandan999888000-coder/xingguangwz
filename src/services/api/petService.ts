import {
  ApiResponse,
  PetActionFeedback,
  PetDailyQuota,
  PetDailyTask,
  PetDashboardState,
  PetGrowthLog,
  PetSpecies,
  PetSpeciesId,
  PetStageLevel,
  PetStageName,
  UserPet,
  UserPetItem,
} from '../../types';
import { requestMockApi, RequestOptions } from './client';
import {
  DEFAULT_DAILY_TASKS,
  MOCK_PET_ITEMS,
  MOCK_PET_NOTICE,
  MOCK_PET_SPECIES,
} from './petMockData';

const PET_STORAGE_KEY = 'xinguang_pet_v2_mock_state';

interface PersistedPetStore {
  pet: UserPet | null;
  inventory: UserPetItem[];
  dailyTasks: PetDailyTask[];
  growthLogs: PetGrowthLog[];
  quota: PetDailyQuota;
  lightPoints: number;
  checkinDays: number;
  lastCheckinDate: string | null;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createFreshQuota(date: string): PetDailyQuota {
  return {
    date,
    feedExpCount: 0,
    feedExpLimit: 4,
    petExpCount: 0,
    petExpLimit: 5,
    playExpCount: 0,
    playExpLimit: 4,
    accompanyExpCount: 0,
    accompanyExpLimit: 4,
    readRewardCount: 0,
    readRewardLimit: 5,
    rewardedArticleIds: [],
  };
}

function createInitialStore(): PersistedPetStore {
  const today = getTodayDateString();
  return {
    pet: null,
    inventory: [
      { itemId: 'item-food-tea-biscuit', quantity: 3 },
      { itemId: 'item-food-warm-milk', quantity: 1 },
      { itemId: 'item-toy-yarn-ball', quantity: 1 },
    ],
    dailyTasks: DEFAULT_DAILY_TASKS.map((t) => ({ ...t })),
    growthLogs: [],
    quota: createFreshQuota(today),
    lightPoints: 40,
    checkinDays: 0,
    lastCheckinDate: null,
  };
}

function loadStore(): PersistedPetStore {
  const today = getTodayDateString();
  if (typeof window === 'undefined') return createInitialStore();
  try {
    const raw = window.localStorage.getItem(PET_STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as PersistedPetStore;

    // 跨日重置每日任务与配额（模拟 Cloudflare Cron 每日重置）
    if (!parsed.quota || parsed.quota.date !== today) {
      parsed.quota = createFreshQuota(today);
      parsed.dailyTasks = DEFAULT_DAILY_TASKS.map((t) => ({ ...t }));
    } else {
      if (typeof parsed.quota.accompanyExpCount !== 'number') {
        parsed.quota.accompanyExpCount = 0;
      }
      if (typeof parsed.quota.accompanyExpLimit !== 'number') {
        parsed.quota.accompanyExpLimit = 4;
      }
    }

    // 惰性计算离线饥饿与快乐缓慢下降，但严格设定保底 25，绝不死亡或退化
    if (parsed.pet) {
      const lastMs = new Date(parsed.pet.attributes.lastSyncedAt).getTime();
      const hoursElapsed = Math.max(0, (Date.now() - lastMs) / (1000 * 60 * 60));
      if (hoursElapsed >= 1) {
        const decay = Math.floor(hoursElapsed * 1.5);
        parsed.pet.attributes.hunger = Math.max(25, parsed.pet.attributes.hunger - decay);
        parsed.pet.attributes.mood = Math.max(25, parsed.pet.attributes.mood - Math.floor(decay * 0.8));
        parsed.pet.attributes.lastSyncedAt = new Date().toISOString();
      }
    }

    return parsed;
  } catch {
    return createInitialStore();
  }
}

function saveStore(store: PersistedPetStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 忽略本地写入异常
  }
}

function computeLevelFromExp(totalExp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(totalExp / 25)) + 1);
}

function evaluateEvolution(
  pet: UserPet,
  species: PetSpecies,
  checkinDays: number
): { stageLevel: PetStageLevel; stageName: PetStageName; title: string } {
  let matched = species.stages[0];
  for (const stage of species.stages) {
    if (
      pet.totalExp >= stage.requiredExp &&
      checkinDays >= stage.requiredCheckinDays &&
      pet.attributes.intimacy >= stage.requiredIntimacy
    ) {
      matched = stage;
    }
  }
  return {
    stageLevel: matched.stageLevel,
    stageName: matched.stageName,
    title: matched.titleReward,
  };
}

function appendLog(
  store: PersistedPetStore,
  eventType: PetGrowthLog['eventType'],
  summary: string
): void {
  const log: PetGrowthLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eventType,
    summary,
    createdAt: new Date().toISOString(),
  };
  store.growthLogs = [log, ...store.growthLogs].slice(0, 40);
}

function incrementTaskProgress(
  store: PersistedPetStore,
  code: PetDailyTask['code'],
  delta = 1
): void {
  store.dailyTasks = store.dailyTasks.map((task) => {
    if (task.code !== code) return task;
    return {
      ...task,
      progress: Math.min(task.target, task.progress + delta),
    };
  });
}

function applyPetGrowth(
  store: PersistedPetStore,
  expGain: number,
  intimacyGain: number,
  lightPointsGain: number
): { leveledUpTo?: number; evolvedTo?: PetStageName } {
  store.lightPoints += lightPointsGain;
  if (!store.pet) return {};

  const prevLevel = store.pet.level;
  const prevStage = store.pet.currentStage;

  store.pet.totalExp += expGain;
  store.pet.attributes.intimacy += intimacyGain;
  store.pet.attributes.lastSyncedAt = new Date().toISOString();

  const nextLevel = computeLevelFromExp(store.pet.totalExp);
  store.pet.level = nextLevel;

  const species =
    MOCK_PET_SPECIES.find((s) => s.id === store.pet?.speciesId) ?? MOCK_PET_SPECIES[0];
  const evolution = evaluateEvolution(store.pet, species, store.checkinDays);

  let leveledUpTo: number | undefined;
  let evolvedTo: PetStageName | undefined;

  if (nextLevel > prevLevel) {
    leveledUpTo = nextLevel;
    appendLog(store, 'level_up', `${store.pet.nickname} 升到了 Lv.${nextLevel}！`);
  }

  if (evolution.stageLevel > prevStage) {
    store.pet.currentStage = evolution.stageLevel;
    store.pet.title = evolution.title;
    evolvedTo = evolution.stageName;
    appendLog(
      store,
      'evolve',
      `惊喜进化！${store.pet.nickname} 迈入「${evolution.stageName}」阶段，获得称号「${evolution.title}」。`
    );
  }

  return { leveledUpTo, evolvedTo };
}

function buildDashboardState(store: PersistedPetStore): PetDashboardState {
  const today = getTodayDateString();
  return {
    pet: store.pet ? { ...store.pet, attributes: { ...store.pet.attributes } } : null,
    speciesList: MOCK_PET_SPECIES,
    itemsCatalog: MOCK_PET_ITEMS,
    inventory: store.inventory.map((i) => ({ ...i })),
    dailyTasks: store.dailyTasks.map((t) => ({ ...t })),
    growthLogs: store.growthLogs.map((l) => ({ ...l })),
    quota: { ...store.quota },
    lightPoints: store.lightPoints,
    checkinDays: store.checkinDays,
    checkedInToday: store.lastCheckinDate === today,
    isMock: true,
  };
}

export const petService = {
  async getDashboardState(options?: RequestOptions): Promise<ApiResponse<PetDashboardState>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        saveStore(store);
        return buildDashboardState(store);
      },
      { delayMs: 140, ...options }
    );
  },

  async adoptPet(
    speciesId: PetSpeciesId,
    nickname: string,
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        const species = MOCK_PET_SPECIES.find((s) => s.id === speciesId);
        if (!species) {
          throw new Error('所选宠物品种不存在。');
        }
        const cleanName = nickname.trim() || species.name;
        const now = new Date().toISOString();

        store.pet = {
          id: `pet-${Date.now()}`,
          speciesId,
          nickname: cleanName.slice(0, 12),
          level: 1,
          currentStage: 1,
          totalExp: 0,
          title: species.stages[0].titleReward,
          equippedDecorId: null,
          adoptedAt: now,
          attributes: {
            hunger: 78,
            mood: 84,
            intimacy: 10,
            lastSyncedAt: now,
          },
          isMock: true,
        };

        appendLog(store, 'adopt', `你领养了「${species.name}」，取名为 ${store.pet.nickname}。`);
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: `欢迎 ${store.pet.nickname} 来到你的阅读书桌旁！`,
          expGained: 0,
          lightPointsGained: 0,
        };
      },
      { delayMs: 200, ...options }
    );
  },

  async petCompanion(options?: RequestOptions): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        if (!store.pet) throw new Error('请先领养一只心光萌宠。');

        const canGainExp = store.quota.petExpCount < store.quota.petExpLimit;
        const expGained = canGainExp ? 10 : 0;
        const intimacyGained = canGainExp ? 6 : 0;

        if (canGainExp) {
          store.quota.petExpCount += 1;
        }

        store.pet.attributes.mood = Math.min(100, store.pet.attributes.mood + 6);
        incrementTaskProgress(store, 'pet_care', 1);

        const { leveledUpTo, evolvedTo } = applyPetGrowth(store, expGained, intimacyGained, 0);
        if (canGainExp) {
          appendLog(store, 'interact', `温柔抚摸了 ${store.pet.nickname}（经验 +${expGained}，快乐 +6）。`);
        }
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: canGainExp
            ? `${store.pet.nickname} 舒服地蹭了蹭你的手心（经验 +${expGained}）`
            : `${store.pet.nickname} 很享受你的抚摸～（今日抚摸经验已达上限）`,
          expGained,
          lightPointsGained: 0,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 140, ...options }
    );
  },

  async accompanyPet(options?: RequestOptions): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        if (!store.pet) throw new Error('请先领养一只心光萌宠。');

        const canGainExp = store.quota.accompanyExpCount < store.quota.accompanyExpLimit;
        const expGained = canGainExp ? 12 : 0;
        const intimacyGained = canGainExp ? 8 : 2;

        if (canGainExp) {
          store.quota.accompanyExpCount += 1;
        }

        store.pet.attributes.mood = Math.min(100, store.pet.attributes.mood + 7);
        incrementTaskProgress(store, 'pet_care', 1);

        const { leveledUpTo, evolvedTo } = applyPetGrowth(store, expGained, intimacyGained, 0);
        if (canGainExp) {
          appendLog(
            store,
            'interact',
            `安静陪伴了 ${store.pet.nickname} 一会儿（亲密 +${intimacyGained}，经验 +${expGained}）。`
          );
        }
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: canGainExp
            ? `${store.pet.nickname} 静静依偎在你手边，心里暖暖的（亲密 +${intimacyGained}，经验 +${expGained}）`
            : `${store.pet.nickname} 静静靠着你，有你在身边就很有安全感（亲密 +${intimacyGained}）`,
          expGained,
          lightPointsGained: 0,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 140, ...options }
    );
  },

  async playWithPet(
    toyItemId?: string,
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        if (!store.pet) throw new Error('请先领养一只心光萌宠。');

        const canGainExp = store.quota.playExpCount < store.quota.playExpLimit;
        let bonusExp = 16;
        let moodDelta = 12;
        let hungerDelta = -4;
        let toyName = '纸团游戏';

        if (toyItemId) {
          const item = MOCK_PET_ITEMS.find((i) => i.id === toyItemId && i.category === 'toy');
          const inv = store.inventory.find((i) => i.itemId === toyItemId);
          if (item && inv && inv.quantity > 0) {
            inv.quantity -= 1;
            bonusExp = item.expBonus;
            moodDelta = item.moodDelta;
            hungerDelta = item.hungerDelta;
            toyName = item.name;
          }
        }

        const expGained = canGainExp ? bonusExp : 0;
        const intimacyGained = canGainExp ? 8 : 0;
        if (canGainExp) {
          store.quota.playExpCount += 1;
        }

        store.pet.attributes.mood = Math.min(100, store.pet.attributes.mood + moodDelta);
        store.pet.attributes.hunger = Math.max(25, store.pet.attributes.hunger + hungerDelta);
        incrementTaskProgress(store, 'pet_care', 1);

        const { leveledUpTo, evolvedTo } = applyPetGrowth(store, expGained, intimacyGained, 0);
        if (canGainExp) {
          appendLog(store, 'interact', `陪 ${store.pet.nickname} 玩了「${toyName}」（经验 +${expGained}）。`);
        }
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: canGainExp
            ? `和 ${store.pet.nickname} 玩「${toyName}」真开心！（经验 +${expGained}）`
            : `${store.pet.nickname} 玩得可开心啦！（今日玩耍经验已达上限）`,
          expGained,
          lightPointsGained: 0,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 140, ...options }
    );
  },

  async feedPet(
    foodItemId: string,
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        if (!store.pet) throw new Error('请先领养一只心光萌宠。');

        const item = MOCK_PET_ITEMS.find((i) => i.id === foodItemId && i.category === 'food');
        if (!item) throw new Error('未找到对应的喂食茶点。');

        const inv = store.inventory.find((i) => i.itemId === foodItemId);
        if (!inv || inv.quantity <= 0) {
          throw new Error('背包里该茶点数量不足，可用心光值免费兑换。');
        }

        inv.quantity -= 1;
        const canGainExp = store.quota.feedExpCount < store.quota.feedExpLimit;
        const expGained = canGainExp ? item.expBonus : 0;
        const intimacyGained = canGainExp ? 7 : 0;
        if (canGainExp) {
          store.quota.feedExpCount += 1;
        }

        store.pet.attributes.hunger = Math.min(100, store.pet.attributes.hunger + item.hungerDelta);
        store.pet.attributes.mood = Math.min(100, store.pet.attributes.mood + item.moodDelta);
        incrementTaskProgress(store, 'pet_care', 1);

        const { leveledUpTo, evolvedTo } = applyPetGrowth(store, expGained, intimacyGained, 0);
        appendLog(
          store,
          'interact',
          `给 ${store.pet.nickname} 喂食了「${item.name}」（饱腹 +${item.hungerDelta}${expGained ? `，经验 +${expGained}` : ''}）。`
        );
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: canGainExp
            ? `${store.pet.nickname} 满足地吃掉了「${item.name}」（经验 +${expGained}）`
            : `${store.pet.nickname} 吃饱啦！（今日喂食经验已达上限）`,
          expGained,
          lightPointsGained: 0,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 160, ...options }
    );
  },

  async redeemItem(
    itemId: string,
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        const item = MOCK_PET_ITEMS.find((i) => i.id === itemId);
        if (!item) throw new Error('道具不存在。');

        const existing = store.inventory.find((i) => i.itemId === itemId);
        if (item.category === 'decor' && existing && existing.quantity > 0) {
          throw new Error('你已经拥有这件免费装饰啦。');
        }

        if (store.lightPoints < item.costLightPoints) {
          throw new Error('心光值还不够哦，多读一篇文章或完成打卡即可获得。');
        }

        store.lightPoints -= item.costLightPoints;
        if (existing) {
          existing.quantity += 1;
        } else {
          store.inventory.push({ itemId, quantity: 1 });
        }

        if (item.category === 'decor' && store.pet) {
          store.pet.equippedDecorId = item.id;
          appendLog(store, 'decor', `兑换并佩戴了新装饰「${item.name}」。`);
        }

        saveStore(store);
        return {
          state: buildDashboardState(store),
          message:
            item.category === 'decor'
              ? `已兑换并自动佩戴「${item.name}」！`
              : `已用心光值免费兑换「${item.name}」×1`,
          expGained: 0,
          lightPointsGained: 0,
        };
      },
      { delayMs: 160, ...options }
    );
  },

  async equipDecor(
    decorId: string | null,
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        if (!store.pet) throw new Error('请先领养一只心光萌宠。');
        if (decorId) {
          const owned = store.inventory.find((i) => i.itemId === decorId && i.quantity > 0);
          if (!owned) throw new Error('尚未拥有该装饰。');
        }
        store.pet.equippedDecorId = decorId;
        saveStore(store);

        const item = decorId ? MOCK_PET_ITEMS.find((i) => i.id === decorId) : null;
        return {
          state: buildDashboardState(store),
          message: item ? `已为 ${store.pet.nickname} 戴上「${item.name}」` : '已取下装饰',
          expGained: 0,
          lightPointsGained: 0,
        };
      },
      { delayMs: 120, ...options }
    );
  },

  async claimTaskReward(
    taskCode: PetDailyTask['code'],
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        const task = store.dailyTasks.find((t) => t.code === taskCode);
        if (!task) throw new Error('任务不存在。');
        if (task.progress < task.target) throw new Error('任务尚未完成。');
        if (task.rewardClaimed) throw new Error('今日已领取过该任务奖励。');

        task.rewardClaimed = true;
        const { leveledUpTo, evolvedTo } = applyPetGrowth(
          store,
          task.rewardExp,
          8,
          task.rewardLightPoints
        );
        appendLog(
          store,
          'interact',
          `完成每日任务「${task.title}」，收获心光值 +${task.rewardLightPoints}、经验 +${task.rewardExp}。`
        );
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: `已领取「${task.title}」奖励：心光值 +${task.rewardLightPoints}，经验 +${task.rewardExp}`,
          expGained: task.rewardExp,
          lightPointsGained: task.rewardLightPoints,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 150, ...options }
    );
  },

  async recordDailyCheckin(options?: RequestOptions): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        const today = getTodayDateString();
        if (store.lastCheckinDate === today) {
          return {
            state: buildDashboardState(store),
            message: '今天已经完成过阅读打卡啦，明天继续吧。',
            expGained: 0,
            lightPointsGained: 0,
          };
        }

        store.lastCheckinDate = today;
        store.checkinDays += 1;
        incrementTaskProgress(store, 'daily_checkin', 1);

        const expGained = 25;
        const lightPointsGained = 30;
        const { leveledUpTo, evolvedTo } = applyPetGrowth(store, expGained, 10, lightPointsGained);
        appendLog(
          store,
          'checkin',
          `完成第 ${store.checkinDays} 天阅读打卡（心光值 +${lightPointsGained}，萌宠经验 +${expGained}）。`
        );
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: store.pet
            ? `打卡成功！心光值 +${lightPointsGained}，${store.pet.nickname} 获得经验 +${expGained}`
            : `打卡成功！已累计获得心光值 +${lightPointsGained}`,
          expGained,
          lightPointsGained,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 180, ...options }
    );
  },

  async recordValidArticleRead(
    articleId: string,
    articleTitle: string,
    options?: RequestOptions
  ): Promise<ApiResponse<PetActionFeedback>> {
    return requestMockApi(
      () => {
        const store = loadStore();
        if (store.quota.rewardedArticleIds.includes(articleId)) {
          return {
            state: buildDashboardState(store),
            message: '今日已领取过本文心光奖励，感谢再次细读。',
            expGained: 0,
            lightPointsGained: 0,
          };
        }

        if (store.quota.readRewardCount >= store.quota.readRewardLimit) {
          return {
            state: buildDashboardState(store),
            message: `今日阅读奖励已达 ${store.quota.readRewardLimit} 篇上限，可以继续安心阅读。`,
            expGained: 0,
            lightPointsGained: 0,
          };
        }

        store.quota.rewardedArticleIds.push(articleId);
        store.quota.readRewardCount += 1;
        incrementTaskProgress(store, 'read_1', 1);
        incrementTaskProgress(store, 'read_3', 1);

        const expGained = 20;
        const lightPointsGained = 25;
        const { leveledUpTo, evolvedTo } = applyPetGrowth(store, expGained, 5, lightPointsGained);
        appendLog(
          store,
          'read',
          `完整阅读《${articleTitle}》（心光值 +${lightPointsGained}，萌宠经验 +${expGained}）。`
        );
        saveStore(store);

        return {
          state: buildDashboardState(store),
          message: store.pet
            ? `阅读心光已点亮！心光值 +${lightPointsGained}，${store.pet.nickname} 获得经验 +${expGained}`
            : `阅读心光已点亮！获得心光值 +${lightPointsGained}`,
          expGained,
          lightPointsGained,
          leveledUpTo,
          evolvedTo,
        };
      },
      { delayMs: 150, ...options }
    );
  },

  async resetDemoPetState(options?: RequestOptions): Promise<ApiResponse<PetDashboardState>> {
    return requestMockApi(
      () => {
        const fresh = createInitialStore();
        saveStore(fresh);
        return buildDashboardState(fresh);
      },
      { delayMs: 120, ...options }
    );
  },
};

export { MOCK_PET_NOTICE };
