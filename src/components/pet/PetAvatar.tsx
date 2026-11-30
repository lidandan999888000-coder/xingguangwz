import { Fan, Flower2, Heart, Lamp, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { PetInteractionType, PetStageLevel } from '../../types';

interface PetAvatarProps {
  imageUrl: string;
  name: string;
  stageLevel: PetStageLevel;
  accentHex: string;
  equippedDecorId?: string | null;
  reaction?: PetInteractionType | null;
  size?: 'sm' | 'md' | 'lg';
}

function renderDecorBadge(decorId?: string | null) {
  switch (decorId) {
    case 'decor-sage-wreath':
      return { label: '鼠尾草花环', Icon: Flower2 };
    case 'decor-amber-lamp':
      return { label: '琥珀小灯', Icon: Lamp };
    case 'decor-starlight-scarf':
      return { label: '星光围巾', Icon: Sparkles };
    case 'decor-bamboo-fan':
      return { label: '素面折扇', Icon: Fan };
    default:
      return null;
  }
}

export function PetAvatar({
  imageUrl,
  name,
  stageLevel,
  accentHex,
  equippedDecorId,
  reaction,
  size = 'lg',
}: PetAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const decor = renderDecorBadge(equippedDecorId);

  const sizeClasses =
    size === 'sm'
      ? 'w-16 h-16 rounded-2xl'
      : size === 'md'
      ? 'w-28 h-28 rounded-2xl'
      : 'w-44 h-44 sm:w-52 sm:h-52 rounded-3xl';

  const reactionTransform =
    reaction === 'pet'
      ? 'scale-[1.04] -translate-y-1'
      : reaction === 'play'
      ? 'scale-[1.05] rotate-2'
      : reaction === 'feed'
      ? 'scale-[1.03]'
      : 'scale-100';

  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        className={`relative overflow-hidden border border-[var(--border-hairline)] bg-[#FAF7F0] transition-transform duration-200 ease-out ${sizeClasses} ${reactionTransform}`}
        style={{
          boxShadow:
            stageLevel >= 4
              ? `0 0 0 2px ${accentHex}40`
              : undefined,
        }}
      >
        {!imgError ? (
          <img
            src={imageUrl}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center text-xs text-[var(--text-secondary)]"
            style={{ backgroundColor: `${accentHex}1A` }}
          >
            <Heart className="w-6 h-6 mb-1" style={{ color: accentHex }} aria-hidden="true" />
            <span>{name}</span>
          </div>
        )}
      </div>

      {decor && size !== 'sm' && (
        <div
          title={`已佩戴：${decor.label}`}
          className="absolute -bottom-2 right-2 inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] shadow-xs"
        >
          <decor.Icon className="w-3 h-3" style={{ color: accentHex }} aria-hidden="true" />
          <span>{decor.label}</span>
        </div>
      )}
    </div>
  );
}
