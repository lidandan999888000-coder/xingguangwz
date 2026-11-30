import {
  ArrowRight,
  ChevronDown,
  Cookie,
  Gamepad2,
  HeartHandshake,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePetCompanion } from '../../hooks/usePetCompanion';
import { PetActionFeedback, PetInteractionType } from '../../types';
import { PetReactionOverlay } from './PetReactionOverlay';

const COLLAPSE_STORAGE_KEY = 'xinguang_floating_pet_collapsed';

const AFFECTIONATE_PET_QUOTES = [
  '好舒服呀！再摸摸我嘛～',
  '被你摸摸头，心情一下子变柔软了。',
  '蹭蹭手心，最喜欢和你贴贴啦！',
];

const ACCOMPANY_QUOTES = [
  '我会一直在书桌边安静陪着你。',
  '慢慢读就好，有我在旁边陪你呀。',
  '今天也很辛苦吧，我们一起歇一会儿。',
];

function readInitialCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function FloatingPetCompanion() {
  const {
    dashboard,
    loading,
    petCompanion,
    accompanyPet,
    playWithPet,
    feedPet,
  } = usePetCompanion();

  const [collapsed, setCollapsed] = useState<boolean>(readInitialCollapsed);
  const [enlarged, setEnlarged] = useState(false);
  const [showFeedList, setShowFeedList] = useState(false);
  const [reaction, setReaction] = useState<PetInteractionType | null>(null);
  const [reactionTick, setReactionTick] = useState(0);
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);

  // 持久化收起 / 展开偏好
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(collapsed));
    } catch {
      // 忽略本地写入受限场景
    }
  }, [collapsed]);

  // 点击萌宠以外的区域自动恢复为日常悬浮大小并收起快捷栏
  useEffect(() => {
    if (!enlarged) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setEnlarged(false);
        setShowFeedList(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setEnlarged(false);
        setShowFeedList(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enlarged]);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    };
  }, []);

  if (loading || !dashboard) {
    return null;
  }

  const pet = dashboard.pet;
  const activeSpecies = pet
    ? dashboard.speciesList.find((s) => s.id === pet.speciesId) ?? dashboard.speciesList[0]
    : dashboard.speciesList[0];

  const currentStage = pet
    ? activeSpecies.stages.find((st) => st.stageLevel === pet.currentStage) ??
      activeSpecies.stages[0]
    : activeSpecies.stages[0];

  const foodItems = dashboard.itemsCatalog.filter((item) => item.category === 'food');
  const availableToy = dashboard.itemsCatalog.find((item) => {
    if (item.category !== 'toy') return false;
    const inv = dashboard.inventory.find((i) => i.itemId === item.id);
    return inv && inv.quantity > 0;
  });

  const showTimedFeedback = (type: PetInteractionType, bubbleText: string) => {
    setReaction(type);
    setReactionTick((c) => c + 1);
    setSpeechBubble(bubbleText);

    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);

    reactionTimerRef.current = window.setTimeout(() => setReaction(null), 780);
    speechTimerRef.current = window.setTimeout(() => setSpeechBubble(null), 2600);
  };

  const handleInteraction = async (
    type: PetInteractionType,
    action: () => Promise<PetActionFeedback>,
    quickQuote: string
  ) => {
    if (busy || !pet) return;
    setBusy(true);
    try {
      const res = await action();
      const text = res.evolvedTo
        ? `进化啦！${pet.nickname} 成长为「${res.evolvedTo}」！`
        : type === 'pet'
        ? `${quickQuote}${res.expGained > 0 ? `（经验 +${res.expGained}）` : ''}`
        : res.message;
      showTimedFeedback(type, text);
    } catch (err) {
      setSpeechBubble(err instanceof Error ? err.message : '操作暂未完成，请稍后重试。');
    } finally {
      setBusy(false);
    }
  };

  const avatarMotionClass =
    reaction === 'pet'
      ? 'pet-react-pet'
      : reaction === 'feed'
      ? 'pet-react-feed'
      : reaction === 'accompany'
      ? 'pet-react-accompany'
      : reaction === 'play'
      ? 'pet-react-play'
      : 'pet-organic-breathe';

  const handleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEnlarged(false);
    setShowFeedList(false);
    setCollapsed(true);
  };

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsed(false);
  };

  const handleShrinkFromEnlarged = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEnlarged(false);
    setShowFeedList(false);
  };

  // 点击萌宠本体：未放大时先变大；已放大时直接在屏幕里触摸「摸摸」
  const handlePetBodyTap = () => {
    if (!enlarged) {
      setEnlarged(true);
      return;
    }

    if (pet) {
      const quote =
        AFFECTIONATE_PET_QUOTES[Math.floor(Math.random() * AFFECTIONATE_PET_QUOTES.length)];
      void handleInteraction('pet', petCompanion, quote);
    }
  };

  return (
    <div
      ref={rootRef}
      className="fixed right-3.5 bottom-[calc(4.4rem+env(safe-area-inset-bottom,0px))] md:right-6 md:bottom-6 z-40 select-none flex flex-col items-end"
    >
      {/* 收起态：贴边小圆形头像，点击仅展开 */}
      {collapsed ? (
        <button
          type="button"
          onClick={handleExpand}
          aria-label={`展开心光萌宠${pet ? ` ${pet.nickname}` : ''}`}
          title="点击展开心光萌宠"
          className="group relative flex items-center justify-center w-11 h-11 rounded-full border-2 border-[var(--bg-surface-elevated)] bg-[var(--bg-surface-elevated)] shadow-md hover:border-[var(--accent-sage)] active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
          style={{
            boxShadow: `0 4px 14px -4px ${activeSpecies.themeColorHex}40, var(--shadow-card)`,
          }}
        >
          <span className="pet-organic-breathe relative w-full h-full rounded-full overflow-hidden block">
            <img
              src={activeSpecies.imageUrl}
              alt={pet ? pet.nickname : activeSpecies.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </span>
        </button>
      ) : (
        <div className="relative flex flex-col items-end gap-2.5">
          {/* 喂食快捷茶点抽屉（仅点击喂食时在宠物上方轻巧浮出） */}
          {enlarged && pet && showFeedList && (
            <div className="pet-panel-enter w-[min(276px,calc(100vw-28px))] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-3 shadow-lg space-y-2">
              <div className="flex items-center justify-between text-[11px] px-0.5">
                <span className="font-medium text-[var(--text-primary)]">给 {pet.nickname} 投喂茶点</span>
                <Link
                  to="/pet"
                  onClick={() => {
                    setEnlarged(false);
                    setShowFeedList(false);
                  }}
                  className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline"
                >
                  兑换更多
                </Link>
              </div>

              <div className="space-y-1.5">
                {foodItems.map((food) => {
                  const qty =
                    dashboard.inventory.find((i) => i.itemId === food.id)?.quantity ?? 0;
                  return (
                    <div
                      key={food.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface)]/75 px-2.5 py-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--text-primary)] truncate">
                          {food.name}（余 {qty}）
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                          饱腹 +{food.hungerDelta} · 经验 +{food.expBonus}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy || qty <= 0}
                        onClick={() =>
                          void handleInteraction(
                            'feed',
                            () => feedPet(food.id),
                            `啊呜～「${food.name}」真香！`
                          )
                        }
                        className="rounded-lg bg-[var(--accent-sage)] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[var(--accent-sage-hover)] disabled:opacity-40 transition-colors cursor-pointer shrink-0 min-h-[30px]"
                      >
                        投喂
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 放大后的轻量互动气泡与状态条（直接围绕宠物本身，不遮挡屏幕） */}
          {enlarged && (
            <div className="pet-panel-enter flex flex-col items-end gap-2 max-w-[calc(100vw-28px)]">
              {/* 萌宠实时回应气泡 */}
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 shadow-sm max-w-[270px]">
                {pet ? (
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {speechBubble ?? '点点我就能摸摸头，今天也要照顾好自己呀。'}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                      {currentStage.stageName} Lv.{pet.level} · 饱腹 {pet.attributes.hunger} · 快乐{' '}
                      {pet.attributes.mood} · 亲密 {pet.attributes.intimacy}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      选一只属于你的阅读小伴侣，日常读书打卡都会陪它成长。
                    </p>
                    <Link
                      to="/pet"
                      onClick={() => setEnlarged(false)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors"
                    >
                      <span>前往领养小屋</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              {/* 围绕放大萌宠的轻量快捷条：喂食、陪伴、玩耍、小屋 */}
              {pet && (
                <div className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/95 backdrop-blur-xs p-1 shadow-md">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setShowFeedList((prev) => !prev)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer min-h-[34px] ${
                      showFeedList
                        ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <Cookie className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                    <span>喂食</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleInteraction(
                        'accompany',
                        accompanyPet,
                        ACCOMPANY_QUOTES[Math.floor(Math.random() * ACCOMPANY_QUOTES.length)]
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)] active:scale-95 transition-all cursor-pointer min-h-[34px]"
                  >
                    <HeartHandshake
                      className="w-3.5 h-3.5 text-[var(--accent-sage)]"
                      aria-hidden="true"
                    />
                    <span>陪伴</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleInteraction(
                        'play',
                        () => playWithPet(availableToy?.id),
                        '哇，玩得好开心呀！'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)] active:scale-95 transition-all cursor-pointer min-h-[34px]"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                    <span>玩耍</span>
                  </button>

                  <Link
                    to="/pet"
                    onClick={() => {
                      setEnlarged(false);
                      setShowFeedList(false);
                    }}
                    className="inline-flex items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:bg-[var(--bg-surface)] transition-colors min-h-[34px]"
                  >
                    <span>小屋</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* 未放大时的短气泡 */}
          {!enlarged && speechBubble && (
            <div className="pet-float-note pointer-events-none whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-sm">
              {speechBubble}
            </div>
          )}

          {/* 萌宠主体：常态 64~70px，点击后柔和变大至 116~128px 供屏幕直接触摸互动 */}
          <div className="relative pb-2">
            {/* 右上角控制钮：放大态下可缩回日常大小；日常态下可收起为小头像 */}
            {enlarged ? (
              <button
                type="button"
                onClick={handleShrinkFromEnlarged}
                aria-label="缩回日常悬浮大小"
                title="缩回日常大小"
                className="absolute -top-1 -right-1 z-30 inline-flex items-center justify-center w-7 h-7 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
              >
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCollapse}
                aria-label="收起悬浮萌宠"
                title="收起为小头像"
                className="absolute -top-1 -right-1 z-30 inline-flex items-center justify-center w-6 h-6 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
              >
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handlePetBodyTap}
              aria-label={
                enlarged
                  ? pet
                    ? `轻触抚摸 ${pet.nickname}`
                    : '查看领养萌宠提示'
                  : `点击放大${pet ? pet.nickname : '心光萌宠'}进行触摸互动`
              }
              className="group relative flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-full"
            >
              <div
                key={reaction ? `float-${reaction}-${reactionTick}` : 'float-idle'}
                className={`relative rounded-full border-2 p-0.5 bg-[var(--bg-surface-elevated)] transition-all duration-200 ease-out ${
                  enlarged
                    ? 'w-[116px] h-[116px] sm:w-[128px] sm:h-[128px] p-1'
                    : 'w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] group-hover:scale-[1.04]'
                } ${reaction ? avatarMotionClass : 'pet-organic-perk'}`}
                style={{
                  borderColor: enlarged
                    ? 'var(--accent-sage)'
                    : 'var(--bg-surface-elevated)',
                  boxShadow: enlarged
                    ? `0 12px 30px -8px ${activeSpecies.themeColorHex}66, var(--shadow-card-hover)`
                    : `0 6px 20px -6px ${activeSpecies.themeColorHex}55, var(--shadow-card)`,
                }}
              >
                <div
                  className={`w-full h-full rounded-full overflow-hidden bg-[var(--bg-surface)] ${
                    reaction ? '' : 'pet-organic-breathe'
                  }`}
                >
                  <img
                    src={activeSpecies.imageUrl}
                    alt={pet ? pet.nickname : activeSpecies.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <PetReactionOverlay
                  reaction={reaction}
                  reactionTick={reactionTick}
                  accentHex={activeSpecies.themeColorHex}
                  compact={!enlarged}
                />
              </div>

              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] shadow-xs whitespace-nowrap max-w-[110px]">
                {!pet && (
                  <Sparkles
                    className="w-2.5 h-2.5 text-[var(--accent-warm)] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">
                  {enlarged && pet ? '轻触摸摸' : pet ? pet.nickname : '领养萌宠'}
                </span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
