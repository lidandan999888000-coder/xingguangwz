import { Check, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { PetAvatar } from '../../components/pet/PetAvatar';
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
    <div className="py-8 sm:py-12 space-y-8">
      <header className="max-w-2xl border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-warm)]">
          心光萌宠 · 初次相遇
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          挑选陪伴你阅读的第一只萌宠
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          通过日常阅读文章、每日打卡与温柔互动陪伴它成长。全部养成体验完全免费，且即使暂别网站，萌宠也绝不会生病或退化。
        </p>
      </header>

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
              className={`card-editorial text-left rounded-2xl border p-5 sm:p-6 transition-colors cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${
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

                <h2 className="mt-4 font-editorial text-xl font-semibold text-[var(--text-primary)]">
                  {species.name}
                </h2>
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

      <UiCard tone="apricot" padding="md" radius="md" className="max-w-xl">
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
            <span>{submitting ? '正在迎接小家伙...' : `领养 ${selectedSpecies.name}`}</span>
          </UiButton>
        </form>
      </UiCard>
    </div>
  );
}
