import { Flower2, Lamp, Sparkles } from 'lucide-react';
import React, { useRef } from 'react';
import { useTheme } from '../../hooks/useTheme';
import { PetSpecies, PetStageLevel } from '../../types';
import {
  PetAnimState,
  PetFeedPropType,
  PetLookTarget,
  PetPlayPropType,
} from '../../types/petAnimation';
import { FoxIdleCue, FoxMoodProfile } from './fox/foxAnimations';
import { PetAvatar } from './PetAvatar';

interface PetRoomSceneProps {
  species: PetSpecies;
  petName: string;
  stageLevel: PetStageLevel;
  previousStageLevel?: PetStageLevel;
  equippedDecorId?: string | null;
  animState?: PetAnimState;
  animTick?: number;
  isBlinking?: boolean;
  isSleeping?: boolean;
  lookTarget?: PetLookTarget;
  autonomousCue?: FoxIdleCue;
  moodProfile?: FoxMoodProfile;
  activeFood?: PetFeedPropType;
  activeToy?: PetPlayPropType;
  speechText?: string;
  onTapPet?: () => void;
  onPointerMove?: (clientX: number, clientY: number, rect: DOMRect) => void;
  onPointerLeave?: () => void;
  busy?: boolean;
  compactPortal?: boolean;
  topLeftSlot?: React.ReactNode;
  topRightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
}

const DAY_BACKDROP = '/src/assets/images/pet_room_sunlit_backdrop_1796057529924.jpg';
const NIGHT_BACKDROP = '/src/assets/images/pet_room_night_backdrop_1796057531614.jpg';

export function PetRoomScene({
  species,
  petName,
  stageLevel,
  previousStageLevel,
  equippedDecorId,
  animState = 'idle',
  animTick = 0,
  isBlinking = false,
  isSleeping = false,
  lookTarget = { x: 0, y: 0 },
  autonomousCue = 'none',
  moodProfile,
  activeFood,
  activeToy,
  speechText,
  onTapPet,
  onPointerMove,
  onPointerLeave,
  busy = false,
  compactPortal = false,
  topLeftSlot,
  topRightSlot,
  bottomSlot,
}: PetRoomSceneProps) {
  const { isDark } = useTheme();
  const stageRef = useRef<HTMLButtonElement | null>(null);
  const useNightScene = isSleeping || isDark;
  const isFox = species.id === 'fox';

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!onPointerMove || !stageRef.current) return;
    onPointerMove(e.clientX, e.clientY, stageRef.current.getBoundingClientRect());
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${
        compactPortal
          ? 'rounded-t-[150px] rounded-b-[28px] min-h-[290px] sm:min-h-[330px] border border-[var(--border-hairline)]'
          : 'rounded-[32px] min-h-[370px] sm:min-h-[450px] border border-[var(--border-hairline)]'
      }`}
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {/* 2D 手绘生活场景背景（日间阳光书房 / 夜间暖灯星夜） */}
      <img
        src={useNightScene ? NIGHT_BACKDROP : DAY_BACKDROP}
        alt={useNightScene ? '静谧夜晚的暖灯书房小屋' : '洒满晨光的木质阅读小屋'}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
      />

      {/* 柔和氛围渐变遮罩：保障文字可读性与空间景深 */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          useNightScene
            ? 'bg-gradient-to-b from-[#161915]/55 via-transparent to-[#161915]/80'
            : 'bg-gradient-to-b from-[#FAF8F2]/55 via-transparent to-[#F1ECE1]/78'
        }`}
      />

      {/* 小屋中真实放置的已佩戴装饰道具（空间反馈） */}
      {equippedDecorId === 'decor-amber-lamp' && (
        <div
          aria-label="小屋桌面已摆放琥珀小灯"
          className="pointer-events-none absolute left-[18%] top-[44%] flex items-center justify-center"
        >
          <span className="absolute w-20 h-20 rounded-full bg-amber-300/35 blur-xl" />
          <span className="relative inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/90 dark:bg-[#272B25]/90 border border-amber-400/40 px-2.5 py-1 text-[10px] font-medium text-[#8C5824] dark:text-amber-200 shadow-xs">
            <Lamp className="w-3 h-3" aria-hidden="true" />
            <span>暖光台灯已亮</span>
          </span>
        </div>
      )}

      {equippedDecorId === 'decor-sage-wreath' && (
        <div
          aria-label="窗边已悬挂鼠尾草花环"
          className="pointer-events-none absolute left-[10%] top-[20%] inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/90 dark:bg-[#272B25]/90 border border-[var(--accent-sage)]/40 px-2.5 py-1 text-[10px] font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] shadow-xs"
        >
          <Flower2 className="w-3 h-3" aria-hidden="true" />
          <span>鼠尾草花环</span>
        </div>
      )}

      {equippedDecorId === 'decor-bamboo-fan' && !compactPortal && (
        <div
          aria-label="书架旁已摆设素面竹折扇"
          className="pointer-events-none absolute right-[10%] top-[24%] inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/90 dark:bg-[#272B25]/90 border border-[var(--border-hairline)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-primary)] shadow-xs"
        >
          <Sparkles className="w-3 h-3 text-[var(--accent-warm)]" aria-hidden="true" />
          <span>竹折扇 · 日日有微光</span>
        </div>
      )}

      {/* 顶部 HUD 浮层 */}
      {(topLeftSlot || topRightSlot) && (
        <div className="relative z-20 flex items-start justify-between gap-3 p-4 sm:p-6">
          <div>{topLeftSlot}</div>
          <div>{topRightSlot}</div>
        </div>
      )}

      {/* 核心萌宠交互舞台：直接站在地毯正中 */}
      <div
        className={`relative z-10 flex flex-col items-center justify-end px-4 ${
          compactPortal ? 'pt-8 pb-5' : 'pt-4 pb-6 sm:pb-8'
        }`}
      >
        {speechText && (
          <div className="mb-2.5 max-w-[290px] sm:max-w-sm rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/94 backdrop-blur-sm px-4 py-2 text-center text-xs sm:text-sm text-[var(--text-primary)] shadow-sm leading-relaxed">
            {speechText}
          </div>
        )}

        <button
          ref={stageRef}
          type="button"
          disabled={busy || !onTapPet}
          onClick={onTapPet}
          onPointerMove={handleMove}
          onPointerLeave={onPointerLeave}
          aria-label={`轻触抚摸 ${petName}`}
          title="轻触萌宠即可温柔摸摸它"
          className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] rounded-3xl disabled:cursor-default"
        >
          {/* 地毯接触投影 */}
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 sm:w-40 h-4 rounded-full bg-black/15 blur-xs pointer-events-none"
          />

          <PetAvatar
            speciesId={species.id}
            imageUrl={species.imageUrl}
            name={petName}
            stageLevel={stageLevel}
            previousStageLevel={previousStageLevel}
            accentHex={species.themeColorHex}
            equippedDecorId={equippedDecorId}
            animState={animState}
            animTick={animTick}
            isBlinking={isBlinking}
            lookTarget={lookTarget}
            autonomousCue={autonomousCue}
            moodProfile={moodProfile}
            activeFood={activeFood}
            activeToy={activeToy}
            size={compactPortal ? 'md' : 'stage'}
            shape={isFox ? 'rounded' : 'circle'}
            transparentBackdrop={isFox}
            showStageBadge={false}
            showDecorBadge={false}
          />
        </button>

        {bottomSlot && <div className="relative z-20 w-full mt-4">{bottomSlot}</div>}
      </div>
    </div>
  );
}
