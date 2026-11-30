import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { petService } from '../services/api';
import {
  PetActionFeedback,
  PetDailyTask,
  PetDashboardState,
  PetSpeciesId,
} from '../types';

interface PetContextValue {
  dashboard: PetDashboardState | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  adoptPet: (speciesId: PetSpeciesId, nickname: string) => Promise<PetActionFeedback>;
  petCompanion: () => Promise<PetActionFeedback>;
  accompanyPet: () => Promise<PetActionFeedback>;
  playWithPet: (toyItemId?: string) => Promise<PetActionFeedback>;
  feedPet: (foodItemId: string) => Promise<PetActionFeedback>;
  redeemItem: (itemId: string) => Promise<PetActionFeedback>;
  equipDecor: (decorId: string | null) => Promise<PetActionFeedback>;
  claimTaskReward: (taskCode: PetDailyTask['code']) => Promise<PetActionFeedback>;
  recordDailyCheckin: () => Promise<PetActionFeedback>;
  recordValidArticleRead: (articleId: string, articleTitle: string) => Promise<PetActionFeedback>;
  resetDemo: () => Promise<void>;
}

const PetContext = createContext<PetContextValue | undefined>(undefined);

export function PetProvider({ children }: { children: React.ReactNode }) {
  const [dashboard, setDashboard] = useState<PetDashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await petService.getDashboardState();
      setDashboard(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载萌宠状态失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const wrapMutation = useCallback(
    async (fn: () => Promise<{ data: PetActionFeedback }>): Promise<PetActionFeedback> => {
      const res = await fn();
      setDashboard(res.data.state);
      return res.data;
    },
    []
  );

  const adoptPet = useCallback(
    (speciesId: PetSpeciesId, nickname: string) =>
      wrapMutation(() => petService.adoptPet(speciesId, nickname)),
    [wrapMutation]
  );

  const petCompanion = useCallback(
    () => wrapMutation(() => petService.petCompanion()),
    [wrapMutation]
  );

  const accompanyPet = useCallback(
    () => wrapMutation(() => petService.accompanyPet()),
    [wrapMutation]
  );

  const playWithPet = useCallback(
    (toyItemId?: string) => wrapMutation(() => petService.playWithPet(toyItemId)),
    [wrapMutation]
  );

  const feedPet = useCallback(
    (foodItemId: string) => wrapMutation(() => petService.feedPet(foodItemId)),
    [wrapMutation]
  );

  const redeemItem = useCallback(
    (itemId: string) => wrapMutation(() => petService.redeemItem(itemId)),
    [wrapMutation]
  );

  const equipDecor = useCallback(
    (decorId: string | null) => wrapMutation(() => petService.equipDecor(decorId)),
    [wrapMutation]
  );

  const claimTaskReward = useCallback(
    (taskCode: PetDailyTask['code']) => wrapMutation(() => petService.claimTaskReward(taskCode)),
    [wrapMutation]
  );

  const recordDailyCheckin = useCallback(
    () => wrapMutation(() => petService.recordDailyCheckin()),
    [wrapMutation]
  );

  const recordValidArticleRead = useCallback(
    (articleId: string, articleTitle: string) =>
      wrapMutation(() => petService.recordValidArticleRead(articleId, articleTitle)),
    [wrapMutation]
  );

  const resetDemo = useCallback(async () => {
    const res = await petService.resetDemoPetState();
    setDashboard(res.data);
  }, []);

  return (
    <PetContext.Provider
      value={{
        dashboard,
        loading,
        error,
        refresh,
        adoptPet,
        petCompanion,
        accompanyPet,
        playWithPet,
        feedPet,
        redeemItem,
        equipDecor,
        claimTaskReward,
        recordDailyCheckin,
        recordValidArticleRead,
        resetDemo,
      }}
    >
      {children}
    </PetContext.Provider>
  );
}

export function usePetCompanion(): PetContextValue {
  const ctx = useContext(PetContext);
  if (!ctx) {
    throw new Error('usePetCompanion 必须在 PetProvider 内部使用');
  }
  return ctx;
}
