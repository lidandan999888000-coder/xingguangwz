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
import { useRef, useState } from 'react';
import { PetAvatar } from '../../components/pet/PetAvatar';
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
  const stageRef = useRef<HTMLButtonElement | null>(null);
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

  const handleStagePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!stageRef.current) return;
    anim.updateLookFromPointer(
      e.clientX,
      e.clientY,
      stageRef.current.getBoundingClientRect()
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="py-6 sm:py-10 space-y-8">
        {/* 顶部标题与核心资源简报 */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div>
            <p className="text-xs font-medium text-[var(--accent-warm)]">
              心光萌宠 · 陪伴养成小屋
            </p>
            <h1 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {pet.nickname} 的阅读书桌
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
            <span>
              心光值：<strong className="text-[var(--text-primary)]">{dashboard.lightPoints}</strong>
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span>
              累计打卡：<strong className="text-[var(--text-primary)]">{dashboard.checkinDays} 天</strong>
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span>
              今日精读：<strong className="text-[var(--text-primary)]">{dashboard.quota.readRewardCount}/{dashboard.quota.readRewardLimit} 篇</strong>
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 左侧：Finch 风格阳光书桌互动舞台 */}
          <UiCard
            tone="elevated"
            padding="none"
            radius="lg"
            aria-label="萌宠主视觉与互动区"
            className="lg:col-span-5 overflow-hidden"
          >
            {/* 柔和氛围舞台区 */}
            <div
              className="relative px-6 pt-7 pb-6 flex flex-col items-center text-center border-b border-[var(--border-hairline)]"
              style={{
                background: anim.isSleeping
                  ? 'radial-gradient(circle at 50% 35%, rgba(198,155,114,0.16) 0%, var(--bg-surface) 78%)'
                  : `radial-gradient(circle at 50% 38%, ${species.themeColorHex}1F 0%, var(--bg-apricot-soft) 52%, var(--bg-surface-elevated) 100%)`,
              }}
            >
              <button
                type="button"
                onClick={() => anim.toggleSleep()}
                aria-label={anim.isSleeping ? '唤醒萌宠' : '让萌宠小憩'}
                title={anim.isSleeping ? '唤醒' : '小憩'}
                className="btn-tactile absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/92 backdrop-blur-xs px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 cursor-pointer min-h-[38px]"
              >
                {anim.isSleeping ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
                    <span>唤醒</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>小憩</span>
                  </>
                )}
              </button>

              <button
                ref={stageRef}
                type="button"
                disabled={busy}
                onClick={() => void runAction(onPet, 'pet')}
                onPointerMove={handleStagePointerMove}
                onPointerLeave={() => anim.clearLook()}
                aria-label={`轻触抚摸 ${pet.nickname}`}
                title="轻触萌宠即可摸摸它"
                className="group relative cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] disabled:cursor-default"
              >
                <PetAvatar
                  speciesId={species.id}
                  imageUrl={species.imageUrl}
                  name={pet.nickname}
                  stageLevel={pet.currentStage}
                  previousStageLevel={anim.evolveFromStage}
                  accentHex={species.themeColorHex}
                  equippedDecorId={pet.equippedDecorId}
                  animState={anim.animState}
                  animTick={anim.animTick}
                  isBlinking={anim.isBlinking}
                  lookTarget={anim.lookTarget}
                  autonomousCue={anim.autonomousCue}
                  moodProfile={anim.moodProfile}
                  activeFood={anim.activeFood}
                  activeToy={anim.activeToy}
                  size="lg"
                />
              </button>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  {species.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentStageInfo.stageName}</span>
                <span aria-hidden="true">·</span>
                <span>Lv.{pet.level}</span>
              </div>

              <h2 className="mt-1 font-editorial text-xl font-semibold text-[var(--text-primary)]">
                {pet.nickname} · {pet.title}
              </h2>

              <p className="mt-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/92 px-4 py-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
                {anim.isSleeping
                  ? `${pet.nickname} 正在安静打盹休息，轻触它或点击「唤醒」就会睁开眼睛看你。`
                  : feedbackBanner ?? species.greetings[pet.level % species.greetings.length]}
              </p>
              {species.id !== 'fox' && (
                <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                  当前为静态插画陪伴展示；「暖心小狐狸」已率先启用 2D 绘本角色动态。
                </p>
              )}
              {errorBanner && (
                <p className="mt-2 text-xs text-[var(--status-error)]">{errorBanner}</p>
              )}
            </div>

            {/* 状态仪表与互动控制区 */}
            <div className="p-6 space-y-6">
              {/* 成长经验进度 */}
              <div className="space-y-2">
                <UiProgressBar
                  label="成长经验"
                  valueLabel={
                    nextStageInfo
                      ? `${pet.totalExp} / ${nextStageInfo.requiredExp}（下阶：${nextStageInfo.stageName}）`
                      : `${pet.totalExp}（已达觉醒阶段）`
                  }
                  value={expProgressCurrent}
                  max={expProgressTarget}
                  tone="sage"
                  height="md"
                />
                {nextStageInfo && (
                  <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    进化参考：打卡 {dashboard.checkinDays}/{nextStageInfo.requiredCheckinDays} 天 · 亲密度 {pet.attributes.intimacy}/{nextStageInfo.requiredIntimacy}
                  </p>
                )}
              </div>

              {/* 饱腹、快乐、亲密度三重可视化状态条 */}
              <div className="grid grid-cols-3 gap-3 pt-1">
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

              {/* 四大温柔互动控制栏 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setShowFeedDrawer((prev) => !prev)}
                  className={`btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border px-2.5 py-3 text-xs font-medium cursor-pointer min-h-[70px] ${
                    showFeedDrawer
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55'
                  }`}
                >
                  <Cookie className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                  <span>喂食</span>
                  <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.feedExpCount}/{dashboard.quota.feedExpLimit}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction(onPet, 'pet')}
                  className="btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-2.5 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 disabled:opacity-50 cursor-pointer min-h-[70px]"
                >
                  <HandHeart className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                  <span>摸摸</span>
                  <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.petExpCount}/{dashboard.quota.petExpLimit}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction(onAccompany, 'accompany')}
                  className="btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-2.5 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 disabled:opacity-50 cursor-pointer min-h-[70px]"
                >
                  <HeartHandshake className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                  <span>陪伴</span>
                  <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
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
                  className="btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-2.5 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/55 disabled:opacity-50 cursor-pointer min-h-[70px]"
                >
                  <Gamepad2 className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                  <span>玩耍</span>
                  <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                    {dashboard.quota.playExpCount}/{dashboard.quota.playExpLimit}
                  </span>
                </button>
              </div>

              {/* 展开式喂食茶点背包 */}
              {showFeedDrawer && (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">选择背包茶点喂食</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('decor')}
                      className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline cursor-pointer"
                    >
                      去兑换茶点
                    </button>
                  </div>
                  <div className="space-y-2">
                    {foodItems.map((food) => {
                      const qty =
                        dashboard.inventory.find((i) => i.itemId === food.id)?.quantity ?? 0;
                      return (
                        <div
                          key={food.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">
                              {food.name}（余 {qty}）
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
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
                            className="min-h-[36px] px-3"
                          >
                            喂食
                          </UiButton>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-[var(--border-hairline)]">
                <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--accent-sage)] mt-0.5" aria-hidden="true" />
                <span>
                  温柔约定：萌宠绝不会因你暂时离开网站而死亡、生病或退化；所有成长体验完全免费。
                </span>
              </div>
            </div>
          </UiCard>

          {/* 右侧：任务、成长手账、图鉴、装饰分页区 */}
          <section aria-label="萌宠详情功能区" className="lg:col-span-7 space-y-5">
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
                { id: 'decor' as const, label: '道具与装饰' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 min-w-[76px] rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[42px] ${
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
      </div>
    </MotionConfig>
  );
}
