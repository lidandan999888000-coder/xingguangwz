import {
  Cookie,
  Gamepad2,
  HandHeart,
  HeartHandshake,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { PetAvatar } from '../../components/pet/PetAvatar';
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
  const [reaction, setReaction] = useState<PetInteractionType | null>(null);
  const [reactionTick, setReactionTick] = useState(0);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pet = dashboard.pet;
  if (!pet) return null;

  const species =
    dashboard.speciesList.find((s) => s.id === pet.speciesId) ?? dashboard.speciesList[0];
  const currentStageInfo =
    species.stages.find((st) => st.stageLevel === pet.currentStage) ?? species.stages[0];
  const nextStageInfo = species.stages.find(
    (st) => st.stageLevel === ((pet.currentStage + 1) as number)
  );

  const expProgressPct = nextStageInfo
    ? Math.min(
        100,
        Math.max(
          8,
          Math.round(
            ((pet.totalExp - currentStageInfo.requiredExp) /
              Math.max(1, nextStageInfo.requiredExp - currentStageInfo.requiredExp)) *
              100
          )
        )
      )
    : 100;

  const foodItems = dashboard.itemsCatalog.filter((item) => item.category === 'food');
  const availableToy = dashboard.itemsCatalog.find((item) => {
    if (item.category !== 'toy') return false;
    const inv = dashboard.inventory.find((i) => i.itemId === item.id);
    return inv && inv.quantity > 0;
  });

  const triggerReaction = (type: PetInteractionType) => {
    setReaction(type);
    setReactionTick((c) => c + 1);
    window.setTimeout(() => setReaction(null), 780);
  };

  const runAction = async (
    action: () => Promise<PetActionFeedback>,
    reactionType?: PetInteractionType
  ) => {
    setBusy(true);
    setErrorBanner(null);
    try {
      const res = await action();
      if (reactionType) triggerReaction(reactionType);
      setFeedbackBanner(
        res.evolvedTo
          ? `进化成功！${pet.nickname} 成长为「${res.evolvedTo}」！`
          : res.message
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : '操作未完成，请稍后重试。');
    } finally {
      setBusy(false);
    }
  };

  return (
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
        {/* 左侧/顶部：宠物主视觉、状态条与日常互动 */}
        <section
          aria-label="萌宠主视觉与互动区"
          className="lg:col-span-5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial p-6 sm:p-7 space-y-6"
        >
          <div className="flex flex-col items-center text-center pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void runAction(onPet, 'pet')}
              aria-label={`轻触抚摸 ${pet.nickname}`}
              title="轻触萌宠即可摸摸它"
              className="group cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] disabled:cursor-default"
            >
              <PetAvatar
                imageUrl={species.imageUrl}
                name={pet.nickname}
                stageLevel={pet.currentStage}
                accentHex={species.themeColorHex}
                equippedDecorId={pet.equippedDecorId}
                reaction={reaction}
                reactionTick={reactionTick}
                size="lg"
              />
            </button>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                {species.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>阶段：{currentStageInfo.stageName}</span>
              <span aria-hidden="true">·</span>
              <span>Lv.{pet.level}</span>
            </div>

            <h2 className="mt-1.5 font-editorial text-xl font-semibold text-[var(--text-primary)]">
              {pet.nickname} · {pet.title}
            </h2>

            <p className="mt-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-4 py-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
              {feedbackBanner ?? species.greetings[pet.level % species.greetings.length]}
            </p>
            {errorBanner && (
              <p className="mt-2 text-xs text-[var(--status-error)]">{errorBanner}</p>
            )}
          </div>

          {/* 成长经验进度条 */}
          <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-[var(--text-primary)]">成长经验</span>
              <span className="text-[var(--text-muted)]">
                {nextStageInfo
                  ? `${pet.totalExp} / ${nextStageInfo.requiredExp}（下一阶段：${nextStageInfo.stageName}）`
                  : `${pet.totalExp}（已达成觉醒阶段）`}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-300"
                style={{ width: `${expProgressPct}%` }}
              />
            </div>
            {nextStageInfo && (
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                进化条件参考：打卡 {dashboard.checkinDays}/{nextStageInfo.requiredCheckinDays} 天 · 亲密度 {pet.attributes.intimacy}/{nextStageInfo.requiredIntimacy}
              </p>
            )}
          </div>

          {/* 饥饿、快乐、亲密度状态 */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-3 py-2.5">
              <p className="text-[11px] text-[var(--text-muted)]">饱腹度</p>
              <p className="mt-0.5 text-base font-semibold text-[var(--text-primary)] tabular-nums">
                {pet.attributes.hunger}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-3 py-2.5">
              <p className="text-[11px] text-[var(--text-muted)]">快乐值</p>
              <p className="mt-0.5 text-base font-semibold text-[var(--text-primary)] tabular-nums">
                {pet.attributes.mood}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-3 py-2.5">
              <p className="text-[11px] text-[var(--text-muted)]">亲密度</p>
              <p className="mt-0.5 text-base font-semibold text-[var(--text-primary)] tabular-nums">
                {pet.attributes.intimacy}
              </p>
            </div>
          </div>

          {/* 喂食、抚摸、陪伴、玩耍四大互动按钮 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => setShowFeedDrawer((prev) => !prev)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2.5 py-3 text-xs font-medium transition-colors cursor-pointer min-h-[64px] ${
                showFeedDrawer
                  ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60'
              }`}
            >
              <Cookie className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>喂食</span>
              <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                经验 {dashboard.quota.feedExpCount}/{dashboard.quota.feedExpLimit}
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void runAction(onPet, 'pet')}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-2.5 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 disabled:opacity-50 transition-colors cursor-pointer min-h-[64px]"
            >
              <HandHeart className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>抚摸</span>
              <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                经验 {dashboard.quota.petExpCount}/{dashboard.quota.petExpLimit}
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void runAction(onAccompany, 'accompany')}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-2.5 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 disabled:opacity-50 transition-colors cursor-pointer min-h-[64px]"
            >
              <HeartHandshake className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>陪伴</span>
              <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                经验 {dashboard.quota.accompanyExpCount}/{dashboard.quota.accompanyExpLimit}
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void runAction(() => onPlay(availableToy?.id), 'play')}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-2.5 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 disabled:opacity-50 transition-colors cursor-pointer min-h-[64px]"
            >
              <Gamepad2 className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>玩耍</span>
              <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                经验 {dashboard.quota.playExpCount}/{dashboard.quota.playExpLimit}
              </span>
            </button>
          </div>

          {/* 展开式喂食茶点背包 */}
          {showFeedDrawer && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 p-4 space-y-3">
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
                      className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">
                          {food.name}（余 {qty}）
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          饱腹 +{food.hungerDelta} · 经验 +{food.expBonus}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy || qty <= 0}
                        onClick={() => void runAction(() => onFeed(food.id), 'feed')}
                        className="rounded-md bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-sage-hover)] disabled:opacity-40 transition-colors cursor-pointer min-h-[34px]"
                      >
                        喂食
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)] leading-relaxed pt-1">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--accent-sage)] mt-0.5" aria-hidden="true" />
            <span>
              温柔约定：萌宠绝不会因你暂时离开网站而死亡、生病或退化；所有成长体验完全免费。
            </span>
          </div>
        </section>

        {/* 右侧/下方：任务、记录、图鉴、装饰分页区 */}
        <section aria-label="萌宠详情功能区" className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] p-1.5 border border-[var(--border-hairline)]">
            {[
              { id: 'tasks' as const, label: '每日任务' },
              { id: 'logs' as const, label: '成长记录' },
              { id: 'pokedex' as const, label: '宠物图鉴' },
              { id: 'decor' as const, label: '道具与装饰' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[76px] rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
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

          {/* 原型阶段说明与重选测试入口 */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[var(--text-muted)]">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent-warm)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{MOCK_PET_NOTICE}</span>
            </div>
            <button
              type="button"
              onClick={() => void onResetDemo()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>重选萌宠体验</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
