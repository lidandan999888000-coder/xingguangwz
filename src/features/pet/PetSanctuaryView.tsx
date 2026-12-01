import {
  Cookie,
  Gamepad2,
  HandHeart,
  HeartHandshake,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { PetRoomScene } from '../../components/pet/PetRoomScene';
import { UiButton, UiCard, UiProgressBar } from '../../components/ui';
import {
  resolveFeedProp,
  resolvePlayProp,
  usePetAnimController,
} from '../../hooks/usePetAnimController';
import { MOCK_PET_NOTICE } from '../../services/api';
import {
  PetActionFeedback,
  PetDailyTask,
  PetDashboardState,
  PetInteractionType,
} from '../../types';
import { PetDecorShopTab } from './PetDecorShopTab';
import { PetGrowthLogTab } from './PetGrowthLogTab';
import { PetPokedexTab } from './PetPokedexTab';
import { PetTasksTab } from './PetTasksTab';

type SanctuaryTab = 'tasks' | 'logs' | 'pokedex' | 'decor';

interface PetSanctuaryViewProps {
  dashboard: PetDashboardState;
  onPet: () => Promise<PetActionFeedback>;
  onAccompany: () => Promise<PetActionFeedback>;
  onPlay: (toyId?: string) => Promise<PetActionFeedback>;
  onFeed: (foodId: string) => Promise<PetActionFeedback>;
  onRedeem: (itemId: string) => Promise<PetActionFeedback>;
  onEquipDecor: (decorId: string | null) => Promise<PetActionFeedback>;
  onClaimTask: (code: PetDailyTask['code']) => Promise<PetActionFeedback>;
  onResetDemo: () => Promise<void>;
}

export function PetSanctuaryView({
  dashboard,
  onPet,
  onAccompany,
  onPlay,
  onFeed,
  onRedeem,
  onEquipDecor,
  onClaimTask,
  onResetDemo,
}: PetSanctuaryViewProps) {
  const [activeTab, setActiveTab] = useState<SanctuaryTab>('tasks');
  const [showFeedDrawer, setShowFeedDrawer] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pet = dashboard.pet;
  const anim = usePetAnimController({
    attributes: pet?.attributes,
    currentStage: pet?.currentStage ?? 1,
  });

  if (!pet) return null;

  const species =
    dashboard.speciesList.find((s) => s.id === pet.speciesId) ?? dashboard.speciesList[0];
  const currentStageInfo =
    species.stages.find((st) => st.stageLevel === pet.currentStage) ?? species.stages[0];
  const nextStageInfo = species.stages.find(
    (st) => st.stageLevel === ((pet.currentStage + 1) as number)
  );

  const expProgressCurrent = nextStageInfo
    ? Math.max(0, pet.totalExp - currentStageInfo.requiredExp)
    : pet.totalExp;
  const expProgressTarget = nextStageInfo
    ? Math.max(1, nextStageInfo.requiredExp - currentStageInfo.requiredExp)
    : Math.max(1, pet.totalExp);

  const claimableTaskCount = dashboard.dailyTasks.filter(
    (t) => t.progress >= t.target && !t.rewardClaimed
  ).length;

  const foodItems = dashboard.itemsCatalog.filter((item) => item.category === 'food');
  const availableToy = dashboard.itemsCatalog.find((item) => {
    if (item.category !== 'toy') return false;
    const inv = dashboard.inventory.find((i) => i.itemId === item.id);
    return inv && inv.quantity > 0;
  });

  const runAction = async (
    action: () => Promise<PetActionFeedback>,
    reactionType?: PetInteractionType,
    opts?: { foodId?: string; toyId?: string }
  ) => {
    if (busy) return;
    setBusy(true);
    setErrorBanner(null);
    const prevStage = pet.currentStage;

    if (reactionType) {
      anim.triggerAnim(reactionType, {
        foodProp: reactionType === 'feed' ? resolveFeedProp(opts?.foodId) : undefined,
        toyProp: reactionType === 'play' ? resolvePlayProp(opts?.toyId) : undefined,
      });
    }

    try {
      const res = await action();
      setFeedbackBanner(
        res.evolvedTo
          ? `进化成功！${pet.nickname} 成长为「${res.evolvedTo}」！`
          : res.message
      );

      if (res.evolvedTo) {
        anim.scheduleCelebration('evolve', 750, prevStage);
      } else if (res.leveledUpTo) {
        anim.scheduleCelebration('levelUp', 750);
      }
    } catch (err) {
      if (reactionType) {
        anim.cancelToIdle();
      }
      setErrorBanner(err instanceof Error ? err.message : '操作未完成，请稍后重试。');
    } finally {
      setBusy(false);
    }
  };

  const sceneSpeech = anim.isSleeping
    ? `${pet.nickname} 正在暖灯下安静打盹休息，轻触它或点「唤醒」就会睁开眼睛看你。`
    : feedbackBanner ?? species.greetings[pet.level % species.greetings.length];

  return (
    <MotionConfig reducedMotion="user">
      <div className="py-6 sm:py-10 space-y-8">
        {/* 一、全景交互式萌宠客厅场景 */}
        <PetRoomScene
          species={species}
          petName={pet.nickname}
          stageLevel={pet.currentStage}
          previousStageLevel={anim.evolveFromStage}
          equippedDecorId={pet.equippedDecorId}
          animState={anim.animState}
          animTick={anim.animTick}
          isBlinking={anim.isBlinking}
          isSleeping={anim.isSleeping}
          lookTarget={anim.lookTarget}
          autonomousCue={anim.autonomousCue}
          moodProfile={anim.moodProfile}
          activeFood={anim.activeFood}
          activeToy={anim.activeToy}
          speechText={sceneSpeech}
          busy={busy}
          onTapPet={() => void runAction(onPet, 'pet')}
          onPointerMove={anim.updateLookFromPointer}
          onPointerLeave={anim.clearLook}
          topLeftSlot={
            <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/92 backdrop-blur-md border border-[var(--border-hairline)] px-4 py-2.5 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                <span className="font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  {species.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentStageInfo.stageName}</span>
                <span aria-hidden="true">·</span>
                <span>Lv.{pet.level}</span>
              </div>
              <h1 className="mt-0.5 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                {pet.nickname} · {pet.title}
              </h1>
            </div>
          }
          topRightSlot={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/92 backdrop-blur-md border border-[var(--border-hairline)] px-3.5 py-2 text-xs text-[var(--text-secondary)] tabular-nums shadow-xs flex flex-wrap items-center gap-2.5">
                <span>
                  心光值 <strong className="text-[var(--text-primary)]">{dashboard.lightPoints}</strong>
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="hidden sm:inline">
                  打卡 <strong className="text-[var(--text-primary)]">{dashboard.checkinDays} 天</strong>
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[var(--text-muted)]">·</span>
                <span>
                  精读 <strong className="text-[var(--text-primary)]">{dashboard.quota.readRewardCount}/{dashboard.quota.readRewardLimit}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => anim.toggleSleep()}
                aria-label={anim.isSleeping ? '唤醒萌宠' : '让萌宠小憩'}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/92 backdrop-blur-md px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 cursor-pointer min-h-[40px] shadow-xs"
              >
                {anim.isSleeping ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
                    <span>唤醒</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                    <span>小憩</span>
                  </>
                )}
              </button>
            </div>
          }
          bottomSlot={
            <div className="max-w-3xl mx-auto rounded-[26px] border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/94 backdrop-blur-md p-4 sm:p-5 space-y-4 shadow-md">
              {errorBanner && (
                <p className="text-xs text-center text-[var(--status-error)]">{errorBanner}</p>
              )}

              {/* 状态仪表条 */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 items-center">
                <UiProgressBar
                  label="成长经验"
                  valueLabel={
                    nextStageInfo
                      ? `${pet.totalExp}/${nextStageInfo.requiredExp}`
                      : `${pet.totalExp}（满阶）`
                  }
                  value={expProgressCurrent}
                  max={expProgressTarget}
                  tone="sage"
                  height="sm"
                />
                <UiProgressBar
                  label="饱腹"
                  valueLabel={`${pet.attributes.hunger}`}
                  value={pet.attributes.hunger}
                  max={100}
                  tone="warm"
                  height="sm"
                />
                <UiProgressBar
                  label="快乐"
                  valueLabel={`${pet.attributes.mood}`}
                  value={pet.attributes.mood}
                  max={100}
                  tone="apricot"
                  height="sm"
                />
                <UiProgressBar
                  label="亲密"
                  valueLabel={`${pet.attributes.intimacy}`}
                  value={pet.attributes.intimacy}
                  max={Math.max(100, nextStageInfo?.requiredIntimacy ?? 100)}
                  tone="sage"
                  height="sm"
                />
              </div>

              {/* 木色奶油底座四大温柔互动控制栏 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setShowFeedDrawer((prev) => !prev)}
                  className={`btn-tactile flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-medium cursor-pointer min-h-[48px] ${
                    showFeedDrawer
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55'
                  }`}
                >
                  <Cookie className="w-4 h-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                  <span>喂食</span>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.feedExpCount}/{dashboard.quota.feedExpLimit}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction(onPet, 'pet')}
                  className="btn-tactile flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 disabled:opacity-50 cursor-pointer min-h-[48px]"
                >
                  <HandHeart className="w-4 h-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                  <span>摸摸</span>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.petExpCount}/{dashboard.quota.petExpLimit}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction(onAccompany, 'accompany')}
                  className="btn-tactile flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 disabled:opacity-50 cursor-pointer min-h-[48px]"
                >
                  <HeartHandshake className="w-4 h-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                  <span>陪伴</span>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.accompanyExpCount}/{dashboard.quota.accompanyExpLimit}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void runAction(() => onPlay(availableToy?.id), 'play', {
                      toyId: availableToy?.id,
                    })
                  }
                  className="btn-tactile flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 disabled:opacity-50 cursor-pointer min-h-[48px]"
                >
                  <Gamepad2 className="w-4 h-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                  <span>玩耍</span>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.playExpCount}/{dashboard.quota.playExpLimit}
                  </span>
                </button>
              </div>

              {/* 展开式喂食茶点抽屉 */}
              {showFeedDrawer && (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">选择茶点喂食（点击即刻投喂）</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('decor');
                        setShowFeedDrawer(false);
                      }}
                      className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline cursor-pointer"
                    >
                      去兑换更多茶点
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {foodItems.map((food) => {
                      const qty =
                        dashboard.inventory.find((i) => i.itemId === food.id)?.quantity ?? 0;
                      return (
                        <div
                          key={food.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[var(--text-primary)] truncate">
                              {food.name}（{qty}）
                            </p>
                            <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                              饱腹 +{food.hungerDelta} · 经验 +{food.expBonus}
                            </p>
                          </div>
                          <UiButton
                            size="sm"
                            disabled={busy || qty <= 0}
                            onClick={() =>
                              void runAction(() => onFeed(food.id), 'feed', {
                                foodId: food.id,
                              })
                            }
                            className="min-h-[32px] px-2.5 shrink-0"
                          >
                            投喂
                          </UiButton>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          }
        />

        {/* 二、五阶段成长里程碑路线条 */}
        <UiCard tone="elevated" padding="md" radius="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                五阶段陪伴成长路径
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {nextStageInfo
                  ? `下一阶段「${nextStageInfo.stageName}」需满足：经验 ${pet.totalExp}/${nextStageInfo.requiredExp} · 打卡 ${dashboard.checkinDays}/${nextStageInfo.requiredCheckinDays} 天 · 亲密 ${pet.attributes.intimacy}/${nextStageInfo.requiredIntimacy}`
                  : `${pet.nickname} 已陪伴你抵达最高的觉醒阶段。`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>零惩罚温柔养成</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {species.stages.map((st) => {
              const unlocked = pet.currentStage >= st.stageLevel;
              const isCurrent = pet.currentStage === st.stageLevel;
              return (
                <div
                  key={st.stageLevel}
                  className={`rounded-2xl border px-3.5 py-3 text-xs transition-colors ${
                    isCurrent
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/70'
                      : unlocked
                      ? 'border-[var(--accent-sage)]/35 bg-[var(--bg-surface)]/80'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] tabular-nums">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {st.stageLevel}阶 · {st.stageName}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                        当前
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)] line-clamp-1">
                    {st.titleReward}
                  </p>
                </div>
              );
            })}
          </div>
        </UiCard>

        {/* 三、任务、成长手账、六大伙伴图鉴、小屋装饰分页区 */}
        <section aria-label="萌宠详情功能区" className="space-y-5">
          <div
            role="tablist"
            aria-label="萌宠小屋功能切换"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[var(--bg-surface)] p-1.5 border border-[var(--border-hairline)]"
          >
            {[
              {
                id: 'tasks' as const,
                label: claimableTaskCount > 0 ? `每日任务 (${claimableTaskCount})` : '每日任务',
              },
              { id: 'logs' as const, label: '成长手账' },
              { id: 'pokedex' as const, label: '宠物图鉴' },
              { id: 'decor' as const, label: '茶点与小屋装饰' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[90px] rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[42px] ${
                  activeTab === tab.id
                    ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'tasks' && (
            <PetTasksTab
              tasks={dashboard.dailyTasks}
              busy={busy}
              onClaim={(code) => runAction(() => onClaimTask(code))}
            />
          )}

          {activeTab === 'logs' && <PetGrowthLogTab logs={dashboard.growthLogs} />}

          {activeTab === 'pokedex' && (
            <PetPokedexTab
              speciesList={dashboard.speciesList}
              currentSpeciesId={pet.speciesId}
              currentStageLevel={pet.currentStage}
            />
          )}

          {activeTab === 'decor' && (
            <PetDecorShopTab
              items={dashboard.itemsCatalog}
              inventory={dashboard.inventory}
              lightPoints={dashboard.lightPoints}
              equippedDecorId={pet.equippedDecorId}
              busy={busy}
              onRedeem={(id) => runAction(() => onRedeem(id))}
              onEquipDecor={(id) => runAction(() => onEquipDecor(id))}
            />
          )}

          {/* 存储说明与重选体验入口 */}
          <UiCard
            tone="soft"
            padding="sm"
            radius="md"
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[var(--text-muted)]"
          >
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{MOCK_PET_NOTICE}</span>
            </div>
            <button
              type="button"
              onClick={() => void onResetDemo()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>重选萌宠体验</span>
            </button>
          </UiCard>
        </section>
      </div>
    </MotionConfig>
  );
}
