import {
  ArrowRight,
  ChevronDown,
  Cookie,
  Gamepad2,
  HandHeart,
  HeartHandshake,
  LayoutGrid,
  Minimize2,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  resolveFeedProp,
  resolvePlayProp,
  usePetAnimController,
} from '../../hooks/usePetAnimController';
import { usePetCompanion } from '../../hooks/usePetCompanion';
import { PetActionFeedback, PetInteractionType } from '../../types';
import { PetAvatar } from './PetAvatar';

const COLLAPSE_STORAGE_KEY = 'xinguang_floating_pet_collapsed';

const AFFECTIONATE_PET_QUOTES = [
  '好舒服呀！耳朵都软下来了～',
  '被你摸摸头，心情一下子亮起来。',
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
  const [panelOpen, setPanelOpen] = useState(false);
  const [showFeedList, setShowFeedList] = useState(false);
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const petButtonRef = useRef<HTMLButtonElement | null>(null);
  const speechTimerRef = useRef<number | null>(null);

  const pet = dashboard?.pet ?? null;

  const anim = usePetAnimController({
    paused: collapsed,
    attributes: pet?.attributes,
    currentStage: pet?.currentStage ?? 1,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(collapsed));
    } catch {
      // 忽略本地写入受限场景
    }
  }, [collapsed]);

  // 点击外部或按 Escape 时收起卡片并恢复为日常悬浮大小
  useEffect(() => {
    if (!enlarged && !panelOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setPanelOpen(false);
        setShowFeedList(false);
        setEnlarged(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (panelOpen) {
          setPanelOpen(false);
          setShowFeedList(false);
        } else {
          setEnlarged(false);
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enlarged, panelOpen]);

  useEffect(() => {
    return () => {
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    };
  }, []);

  if (loading || !dashboard) {
    return null;
  }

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

  const showBubble = (text: string) => {
    setSpeechBubble(text);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => setSpeechBubble(null), 2600);
  };

  const handleInteraction = async (
    type: PetInteractionType,
    action: () => Promise<PetActionFeedback>,
    quickQuote: string,
    opts?: { foodId?: string; toyId?: string }
  ) => {
    if (busy || !pet) return;
    setBusy(true);
    const prevStage = pet.currentStage;

    // 点击后立即触发角色视觉动作（不等待接口延迟）
    anim.triggerAnim(type, {
      foodProp: type === 'feed' ? resolveFeedProp(opts?.foodId) : undefined,
      toyProp: type === 'play' ? resolvePlayProp(opts?.toyId) : undefined,
    });

    try {
      const res = await action();
      const text = res.evolvedTo
        ? `进化啦！${pet.nickname} 成长为「${res.evolvedTo}」！`
        : type === 'pet'
        ? `${quickQuote}${res.expGained > 0 ? `（经验 +${res.expGained}）` : ''}`
        : res.message;
      showBubble(text);

      if (res.evolvedTo) {
        anim.scheduleCelebration('evolve', 750, prevStage);
      } else if (res.leveledUpTo) {
        anim.scheduleCelebration('levelUp', 750);
      }
    } catch (err) {
      anim.cancelToIdle();
      showBubble(err instanceof Error ? err.message : '操作暂未完成，请稍后重试。');
    } finally {
      setBusy(false);
    }
  };

  const handleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPanelOpen(false);
    setShowFeedList(false);
    setEnlarged(false);
    setCollapsed(true);
  };

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsed(false);
  };

  const handleShrinkFromEnlarged = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPanelOpen(false);
    setShowFeedList(false);
    setEnlarged(false);
  };

  const handleToggleCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEnlarged(true);
    setPanelOpen((prev) => {
      if (prev) setShowFeedList(false);
      return !prev;
    });
  };

  // 核心交互：
  // 1) 未放大时，点击萌宠仅单独放大萌宠本身（不呼出卡片）
  // 2) 放大后，直接点击萌宠本身即可触发抚摸互动（不呼出卡片）
  const handlePetBodyTap = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!enlarged) {
      setEnlarged(true);
      return;
    }

    if (!pet) {
      setPanelOpen(true);
      return;
    }

    const quote =
      AFFECTIONATE_PET_QUOTES[Math.floor(Math.random() * AFFECTIONATE_PET_QUOTES.length)];
    void handleInteraction('pet', petCompanion, quote);
  };

  const handlePetPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!enlarged || !petButtonRef.current) return;
    anim.updateLookFromPointer(
      e.clientX,
      e.clientY,
      petButtonRef.current.getBoundingClientRect()
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="fixed right-3.5 bottom-[calc(4.4rem+env(safe-area-inset-bottom,0px))] md:right-6 md:bottom-6 z-40 select-none flex flex-col items-end"
      >
        {/* 收起态：贴边小圆形头像，动画完全暂停 */}
        {collapsed ? (
          <button
            type="button"
            onClick={handleExpand}
            aria-label={`展开心光萌宠${pet ? ` ${pet.nickname}` : ''}`}
            title="点击展开心光萌宠"
            className="group relative flex items-center justify-center w-11 h-11 rounded-full border-2 border-[var(--bg-surface-elevated)] bg-[var(--bg-surface-elevated)] shadow-md hover:border-[var(--accent-sage)] active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] overflow-hidden"
            style={{
              boxShadow: `0 4px 14px -4px ${activeSpecies.themeColorHex}40, var(--shadow-card)`,
            }}
          >
            <PetAvatar
              speciesId={activeSpecies.id}
              imageUrl={activeSpecies.imageUrl}
              name={pet ? pet.nickname : activeSpecies.name}
              stageLevel={pet ? pet.currentStage : 1}
              accentHex={activeSpecies.themeColorHex}
              equippedDecorId={pet?.equippedDecorId}
              animState="idle"
              isPaused={true}
              size="xs"
              shape="circle"
              showStageBadge={false}
              showDecorBadge={false}
            />
          </button>
        ) : (
          <div className="relative flex flex-col items-end gap-2.5">
            {/* 保留的互动卡片功能：仅用户主动点击「卡片」按钮时才呼出 */}
            <AnimatePresence>
              {panelOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="w-[min(296px,calc(100vw-24px))] rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/98 backdrop-blur-md p-3.5 shadow-xl space-y-2.5"
                >
                  {/* 卡片头部信息与小憩/关闭 */}
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {pet ? `${pet.nickname} · ${currentStage.stageName}` : activeSpecies.name}
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                        {pet
                          ? `Lv.${pet.level} · 饱腹 ${pet.attributes.hunger} · 快乐 ${pet.attributes.mood} · 亲密 ${pet.attributes.intimacy}`
                          : '陪伴你温柔阅读的小伴侣'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {pet && (
                        <button
                          type="button"
                          onClick={() => anim.toggleSleep()}
                          aria-label={anim.isSleeping ? '唤醒萌宠' : '让萌宠小憩'}
                          title={anim.isSleeping ? '唤醒' : '小憩'}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                        >
                          {anim.isSleeping ? (
                            <Sun className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
                          ) : (
                            <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPanelOpen(false);
                          setShowFeedList(false);
                        }}
                        aria-label="关闭互动卡片"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* 卡片反馈语 */}
                  <p className="rounded-xl bg-[var(--bg-surface)]/80 px-3 py-2 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {pet
                      ? speechBubble ??
                        (anim.isSleeping
                          ? '正在安静打盹休息，轻触萌宠或点击唤醒即可继续互动。'
                          : '可直接点下方按钮喂食、陪伴、玩耍，也可直接轻触狐狸摸摸头。')
                      : '选一只属于你的阅读小伴侣，日常读书打卡都会陪它成长。'}
                  </p>

                  {/* 喂食茶点列表 */}
                  {pet && showFeedList && (
                    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] px-1">
                        <span className="font-medium text-[var(--text-primary)]">选择投喂茶点</span>
                        <Link
                          to="/pet"
                          onClick={() => {
                            setPanelOpen(false);
                            setShowFeedList(false);
                            setEnlarged(false);
                          }}
                          className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline"
                        >
                          兑换更多
                        </Link>
                      </div>

                      {foodItems.map((food) => {
                        const qty =
                          dashboard.inventory.find((i) => i.itemId === food.id)?.quantity ?? 0;
                        return (
                          <div
                            key={food.id}
                            className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px]"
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
                                  `啊呜～「${food.name}」真香！`,
                                  { foodId: food.id }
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
                  )}

                  {/* 摸摸、喂食、陪伴、玩耍快捷按钮 */}
                  {pet ? (
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void handleInteraction(
                            'pet',
                            petCompanion,
                            AFFECTIONATE_PET_QUOTES[
                              Math.floor(Math.random() * AFFECTIONATE_PET_QUOTES.length)
                            ]
                          )
                        }
                        className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 py-2 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 active:scale-95 transition-all cursor-pointer min-h-[48px] disabled:opacity-50"
                      >
                        <HandHeart className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                        <span>摸摸</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setShowFeedList((prev) => !prev)}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-medium transition-all cursor-pointer min-h-[48px] disabled:opacity-50 ${
                          showFeedList
                            ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60'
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
                        className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 py-2 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 active:scale-95 transition-all cursor-pointer min-h-[48px] disabled:opacity-50"
                      >
                        <HeartHandshake className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                        <span>陪伴</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void handleInteraction(
                            'play',
                            () => playWithPet(availableToy?.id),
                            '哇，玩得好开心呀！',
                            { toyId: availableToy?.id }
                          )
                        }
                        className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 py-2 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 active:scale-95 transition-all cursor-pointer min-h-[48px] disabled:opacity-50"
                      >
                        <Gamepad2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                        <span>玩耍</span>
                      </button>
                    </div>
                  ) : (
                    <Link
                      to="/pet"
                      onClick={() => {
                        setPanelOpen(false);
                        setEnlarged(false);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-xs font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px]"
                    >
                      <span>前往领养小屋</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}

                  {pet && (
                    <div className="flex items-center justify-between pt-1 border-t border-[var(--border-hairline)] text-[11px]">
                      <span className="text-[var(--text-muted)]">
                        {activeSpecies.id === 'fox'
                          ? '2D 绘本动态陪伴中'
                          : '点击前往萌宠小屋查看详情'}
                      </span>
                      <Link
                        to="/pet"
                        onClick={() => {
                          setPanelOpen(false);
                          setShowFeedList(false);
                          setEnlarged(false);
                        }}
                        className="inline-flex items-center gap-0.5 font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline"
                      >
                        <span>进入小屋</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* 无卡片直接互动时的轻量语音气泡（仅交互后短暂浮现） */}
            <AnimatePresence>
              {!panelOpen && speechBubble && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className="pointer-events-none max-w-[230px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-sm leading-relaxed"
                >
                  {speechBubble}
                </motion.div>
              )}
            </AnimatePresence>

            {/* 悬浮萌宠本体：
                - 常态：68px~74px，点击后仅单独放大至 128px~144px（不呼出卡片）
                - 放大态：直接点击萌宠本体即抚摸互动，另保留左上角「卡片」按钮随时呼出完整互动卡 */}
            <div className="relative pb-2">
              {/* 左上角：独立呼出/关闭互动卡片按钮（无论常态或放大态均可随时点开） */}
              <button
                type="button"
                onClick={handleToggleCard}
                aria-expanded={panelOpen}
                aria-label={panelOpen ? '收起互动卡片' : '呼出萌宠互动卡片'}
                title={panelOpen ? '收起互动卡片' : '呼出互动卡片'}
                className={`absolute -top-1.5 -left-1.5 z-30 inline-flex items-center justify-center gap-1 rounded-full border shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${
                  enlarged ? 'h-7 px-2.5 text-[11px] font-medium' : 'w-6 h-6'
                } ${
                  panelOpen
                    ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60'
                }`}
              >
                <LayoutGrid className="w-3 h-3 shrink-0" aria-hidden="true" />
                {enlarged && <span>卡片</span>}
              </button>

              {/* 右上角：放大态可缩回日常大小；日常态可收起为小头像 */}
              {enlarged ? (
                <button
                  type="button"
                  onClick={handleShrinkFromEnlarged}
                  aria-label="缩回日常悬浮大小"
                  title="缩回日常大小"
                  className="absolute -top-1.5 -right-1.5 z-30 inline-flex items-center justify-center w-7 h-7 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
                >
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCollapse}
                  aria-label="收起悬浮萌宠"
                  title="收起为小头像"
                  className="absolute -top-1.5 -right-1.5 z-30 inline-flex items-center justify-center w-6 h-6 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/60 shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
                >
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}

              <button
                ref={petButtonRef}
                type="button"
                disabled={busy}
                onClick={handlePetBodyTap}
                onPointerMove={handlePetPointerMove}
                onPointerLeave={() => anim.clearLook()}
                aria-label={
                  enlarged
                    ? pet
                      ? `轻触抚摸 ${pet.nickname}`
                      : '查看领养提示'
                    : `点击单独放大${pet ? pet.nickname : '心光萌宠'}`
                }
                className="group relative flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-full disabled:cursor-default"
              >
                <motion.div
                  layout
                  transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                  className={`relative border-2 bg-[var(--bg-surface-elevated)] overflow-hidden ${
                    enlarged
                      ? 'w-[128px] h-[128px] sm:w-[144px] sm:h-[144px] rounded-[36px] p-1'
                      : 'w-[68px] h-[68px] sm:w-[74px] sm:h-[74px] rounded-full p-0.5 group-hover:scale-[1.04]'
                  }`}
                  style={{
                    borderColor: enlarged
                      ? 'var(--accent-sage)'
                      : 'var(--bg-surface-elevated)',
                    boxShadow: enlarged
                      ? `0 14px 32px -8px ${activeSpecies.themeColorHex}66, var(--shadow-card-hover)`
                      : `0 6px 20px -6px ${activeSpecies.themeColorHex}55, var(--shadow-card)`,
                  }}
                >
                  <PetAvatar
                    speciesId={activeSpecies.id}
                    imageUrl={activeSpecies.imageUrl}
                    name={pet ? pet.nickname : activeSpecies.name}
                    stageLevel={pet ? pet.currentStage : 1}
                    previousStageLevel={anim.evolveFromStage}
                    accentHex={activeSpecies.themeColorHex}
                    equippedDecorId={pet?.equippedDecorId}
                    animState={anim.animState}
                    animTick={anim.animTick}
                    isBlinking={anim.isBlinking}
                    isPaused={collapsed}
                    lookTarget={anim.lookTarget}
                    autonomousCue={anim.autonomousCue}
                    moodProfile={anim.moodProfile}
                    activeFood={anim.activeFood}
                    activeToy={anim.activeToy}
                    size="xs"
                    shape={enlarged ? 'rounded' : 'circle'}
                    showStageBadge={false}
                    showDecorBadge={false}
                  />
                </motion.div>

                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] shadow-xs whitespace-nowrap max-w-[116px]">
                  {!pet && (
                    <Sparkles
                      className="w-2.5 h-2.5 text-[var(--accent-warm)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">
                    {enlarged && pet
                      ? anim.isSleeping
                        ? '轻触唤醒'
                        : '点我摸摸'
                      : pet
                      ? pet.nickname
                      : '领养萌宠'}
                  </span>
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
