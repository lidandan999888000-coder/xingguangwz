import { CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { PetAvatar } from '../../components/pet/PetAvatar';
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
  const activeSpecies = speciesList.find((s) => s.id === inspectId) ?? speciesList[0];
  const isCurrentPartner = activeSpecies.id === currentSpeciesId;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {speciesList.map((species) => {
          const active = species.id === inspectId;
          return (
            <button
              key={species.id}
              type="button"
              onClick={() => setInspectId(species.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                active
                  ? 'bg-[var(--accent-sage)] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {species.name}
              {species.id === currentSpeciesId ? '（当前）' : ''}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <PetAvatar
          imageUrl={activeSpecies.imageUrl}
          name={activeSpecies.name}
          stageLevel={isCurrentPartner ? currentStageLevel : 1}
          accentHex={activeSpecies.themeColorHex}
          size="md"
        />
        <div>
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
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-semibold tracking-wider text-[var(--text-muted)]">
          五阶段成长与进化形态路线
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeSpecies.stages.map((stage) => {
            const unlocked = isCurrentPartner && currentStageLevel >= stage.stageLevel;
            return (
              <div
                key={stage.stageLevel}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-[var(--accent-sage)]/55 bg-[var(--accent-sage-soft)]/50'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]'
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
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
