import { Check, Sparkles } from 'lucide-react';
import { PetItem, UserPetItem } from '../../types';

interface PetDecorShopTabProps {
  items: PetItem[];
  inventory: UserPetItem[];
  lightPoints: number;
  equippedDecorId: string | null;
  busy: boolean;
  onRedeem: (itemId: string) => Promise<void>;
  onEquipDecor: (decorId: string | null) => Promise<void>;
}

const CATEGORY_LABEL: Record<PetItem['category'], string> = {
  food: '茶点食物',
  toy: '陪伴玩具',
  decor: '外观装饰',
};

export function PetDecorShopTab({
  items,
  inventory,
  lightPoints,
  equippedDecorId,
  busy,
  onRedeem,
  onEquipDecor,
}: PetDecorShopTabProps) {
  const getQty = (itemId: string) =>
    inventory.find((i) => i.itemId === itemId)?.quantity ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs sm:text-sm">
        <span className="text-[var(--text-secondary)]">
          所有道具与装饰均可用阅读和打卡获得的心光值免费兑换，不设任何付费门槛。
        </span>
        <span className="font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] tabular-nums whitespace-nowrap">
          当前心光值：{lightPoints}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => {
          const qty = getQty(item.id);
          const isDecor = item.category === 'decor';
          const isEquipped = isDecor && equippedDecorId === item.id;
          const canAfford = lightPoints >= item.costLightPoints;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                  <span>{CATEGORY_LABEL[item.category]}</span>
                  <span>{isDecor ? (qty > 0 ? '已拥有' : '未兑换') : `背包：${qty}`}</span>
                </div>

                <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[var(--text-primary)]">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </p>

                {!isDecor && (
                  <p className="mt-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                    效果：
                    {item.hungerDelta > 0 ? ` 饱腹 +${item.hungerDelta}` : ''}
                    {item.moodDelta > 0 ? ` 快乐 +${item.moodDelta}` : ''}
                    {item.expBonus > 0 ? ` · 经验 +${item.expBonus}` : ''}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
                <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                  {item.costLightPoints} 心光值
                </span>

                {isDecor && qty > 0 ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onEquipDecor(isEquipped ? null : item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer min-h-[38px] ${
                      isEquipped
                        ? 'border border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                        : 'bg-[var(--accent-sage)] text-white hover:bg-[var(--accent-sage-hover)]'
                    }`}
                  >
                    {isEquipped ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>已佩戴（取下）</span>
                      </>
                    ) : (
                      <span>佩戴装饰</span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy || !canAfford}
                    onClick={() => void onRedeem(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-sage-hover)] disabled:opacity-45 transition-colors cursor-pointer min-h-[38px]"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{canAfford ? '免费兑换' : '心光值不足'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
