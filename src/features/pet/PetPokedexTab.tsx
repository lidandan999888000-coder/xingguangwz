import { CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { PetAvatar } from '../../components/pet/PetAvatar';
import { UiCard } from '../../components/ui';
import { PetSpecies, PetSpeciesId, PetStageLevel } from '../../types';

interface PetPokedexTabProps {
  speciesList: PetSpecies[];
  currentSpeciesId: PetSpeciesId;
  currentStageLevel: PetStageLevel;
}

export function PetPokedexTab({
  speciesList,
  currentSpeciesId,
  currentStageLevel,
}: PetPokedexTabProps) {
  const [inspectId, setInspectId] = useState<PetSpeciesId>(currentSpeciesId);
  const [previewStage, setPreviewStage] = useState<PetStageLevel>(currentStageLevel);

  const activeSpecies = speciesList.find((s) => s.id === inspectId) ?? speciesList[0];
  const isCurrentPartner = activeSpecies.id === currentSpeciesId;

  const handleSelectSpecies = (id: PetSpeciesId) => {
    setInspectId(id);
    setPreviewStage(id === currentSpeciesId ? currentStageLevel : 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {speciesList.map((species) => {
          const active = species.id === inspectId;
          return (
            <button
              key={species.id}
              type="button"
              onClick={() => handleSelectSpecies(species.id)}
              className={`btn-tactile px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap min-h-[40px] border ${
                active
                  ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {species.name}
              {species.id === currentSpeciesId ? '（当前）' : ''}
            </button>
          );
        })}
      </div>

      <UiCard
        tone="elevated"
        padding="md"
        radius="md"
        className="flex flex-col sm:flex-row items-start sm:items-center gap-5"
      >
        <div
          className="rounded-2xl p-1 shrink-0"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${activeSpecies.themeColorHex}20 0%, transparent 72%)`,
          }}
        >
          <PetAvatar
            speciesId={activeSpecies.id}
            imageUrl={activeSpecies.imageUrl}
            name={activeSpecies.name}
            stageLevel={previewStage}
            accentHex={activeSpecies.themeColorHex}
            size="md"
            showStageBadge={true}
          />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>{activeSpecies.personality}</span>
            <span aria-hidden="true">·</span>
            <span>契合栏目：{activeSpecies.affinityColumnName}</span>
          </div>
          <h3 className="mt-1 font-editorial text-xl font-semibold text-[var(--text-primary)]">
            {activeSpecies.name}
          </h3>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            {activeSpecies.bio}
          </p>
          {activeSpecies.id === 'fox' && (
            <p className="mt-2 text-[11px] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
              点击下方任意阶段卡片即可预览暖心小狐狸对应阶段的外观变化。
            </p>
          )}
        </div>
      </UiCard>

      <div className="space-y-3">
        <h4 className="text-xs font-semibold tracking-wider text-[var(--text-muted)]">
          五阶段成长与进化形态路线
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeSpecies.stages.map((stage) => {
            const unlocked = isCurrentPartner && currentStageLevel >= stage.stageLevel;
            const isPreviewing = previewStage === stage.stageLevel;
            return (
              <button
                key={stage.stageLevel}
                type="button"
                onClick={() => setPreviewStage(stage.stageLevel)}
                className={`btn-tactile text-left rounded-2xl border p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)] ${
                  isPreviewing
                    ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/70 ring-1 ring-[var(--accent-sage)]/30'
                    : unlocked
                    ? 'border-[var(--accent-sage)]/45 bg-[var(--accent-sage-soft)]/40 hover:border-[var(--accent-sage)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] hover:border-[var(--accent-sage)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-editorial text-base font-semibold text-[var(--text-primary)]">
                      {stage.stageLevel}. {stage.stageName}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      · 称号「{stage.titleReward}」
                    </span>
                  </div>
                  {unlocked ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--accent-sage)] shrink-0"
                      aria-label="已解锁"
                    />
                  ) : (
                    <Lock
                      className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                      aria-label="待解锁"
                    />
                  )}
                </div>

                <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {stage.stageDescription}
                </p>

                <p className="mt-2.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                  解锁条件：累计经验 {stage.requiredExp} · 打卡 {stage.requiredCheckinDays} 天 · 亲密度 {stage.requiredIntimacy}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
