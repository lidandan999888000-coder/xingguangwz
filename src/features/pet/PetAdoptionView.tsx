import { Check, Sparkles } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import React, { useState } from 'react';
import { PetAvatar } from '../../components/pet/PetAvatar';
import { PetRoomScene } from '../../components/pet/PetRoomScene';
import { UiButton, UiCard } from '../../components/ui';
import { PetSpecies, PetSpeciesId } from '../../types';

interface PetAdoptionViewProps {
  speciesList: PetSpecies[];
  onAdopt: (speciesId: PetSpeciesId, nickname: string) => Promise<void>;
}

export function PetAdoptionView({ speciesList, onAdopt }: PetAdoptionViewProps) {
  const [selectedId, setSelectedId] = useState<PetSpeciesId>(speciesList[0].id);
  const [nickname, setNickname] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedSpecies = speciesList.find((s) => s.id === selectedId) ?? speciesList[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onAdopt(selectedId, nickname.trim() || selectedSpecies.name);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '领养未成功，请重试。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="py-6 sm:py-10 space-y-8">
        {/* 顶部实时书房预览 + 领养表单 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <header className="space-y-2.5">
              <p className="text-xs font-medium text-[var(--accent-warm)]">
                心光萌宠 · 初次相遇
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                挑选陪伴你阅读的第一位伙伴
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.82]">
                通过日常阅读文章、每日打卡与温柔互动陪伴它成长。全部养成体验完全免费，且即使暂别网站，萌宠也绝不会生病或退化。
              </p>
            </header>

            <UiCard tone="apricot" padding="md" radius="lg">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="pet-nickname-input"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    给「{selectedSpecies.name}」取个名字（可选）
                  </label>
                  <input
                    id="pet-nickname-input"
                    type="text"
                    maxLength={12}
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder={`默认叫作：${selectedSpecies.name}`}
                    className="mt-2 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-sage)] min-h-[44px]"
                  />
                </div>

                {errorMsg && <p className="text-xs text-[var(--status-error)]">{errorMsg}</p>}

                <UiButton type="submit" disabled={submitting} size="lg">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? '正在迎接小家伙...' : `带 ${selectedSpecies.name} 回阅读小屋`}</span>
                </UiButton>
              </form>
            </UiCard>
          </div>

          <div className="lg:col-span-6">
            <PetRoomScene
              compactPortal
              species={selectedSpecies}
              petName={nickname.trim() || selectedSpecies.name}
              stageLevel={1}
              speechText={selectedSpecies.greetings[0]}
              topLeftSlot={
                <span className="rounded-full bg-[var(--bg-surface-elevated)]/92 backdrop-blur-sm border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                  小屋实景预览 · {selectedSpecies.name}
                </span>
              }
            />
          </div>
        </div>

        {/* 六位阅读伙伴挑选清单 */}
        <section aria-label="挑选萌宠伙伴" className="space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
            六位温暖阅读伙伴
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {speciesList.map((species) => {
              const isSelected = species.id === selectedId;
              return (
                <button
                  key={species.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(species.id);
                  }}
                  className={`card-editorial text-left rounded-3xl border p-5 sm:p-6 transition-colors cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${
                    isSelected
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/55'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] hover:border-[var(--accent-sage)]/50'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="rounded-2xl p-1"
                        style={{
                          background: `radial-gradient(circle at 50% 45%, ${species.themeColorHex}22 0%, transparent 72%)`,
                        }}
                      >
                        <PetAvatar
                          speciesId={species.id}
                          imageUrl={species.imageUrl}
                          name={species.name}
                          stageLevel={1}
                          accentHex={species.themeColorHex}
                          size="md"
                        />
                      </div>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>已选定</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-editorial text-xl font-semibold text-[var(--text-primary)]">
                      {species.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                      {species.personality} · 偏爱栏目：{species.affinityColumnName}
                    </p>
                    <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {species.bio}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
