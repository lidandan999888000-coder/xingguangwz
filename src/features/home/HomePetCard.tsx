import { ArrowRight, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PetAvatar } from '../../components/pet/PetAvatar';
import { usePetCompanion } from '../../hooks/usePetCompanion';

export function HomePetCard() {
  const { dashboard, loading } = usePetCompanion();

  if (loading || !dashboard) {
    return null;
  }

  const { pet, speciesList, quota, lightPoints } = dashboard;

  if (!pet) {
    return (
      <section aria-labelledby="home-pet-invite-heading" className="py-8">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl border border-[var(--border-hairline)] bg-[var(--accent-sage-soft)] flex items-center justify-center text-[var(--accent-sage)] shrink-0">
              <HeartHandshake className="w-6 h-6" strokeWidth={1.6} aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  心光萌宠
                </span>
                <span aria-hidden="true">·</span>
                <span>温暖陪伴阅读</span>
              </div>
              <h2
                id="home-pet-invite-heading"
                className="mt-1 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)]"
              >
                领养一只陪你每天读书的小伙伴
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                暖心小狐狸、云朵兔兔、团团熊猫等 6 位伙伴等你挑选，阅读和打卡就能伴它成长。
              </p>
            </div>
          </div>

          <Link
            to="/pet"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span>挑选萌宠</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  const species = speciesList.find((s) => s.id === pet.speciesId) ?? speciesList[0];
  const stage =
    species.stages.find((st) => st.stageLevel === pet.currentStage) ?? species.stages[0];
  const greeting = species.greetings[0];

  return (
    <section aria-labelledby="home-pet-status-heading" className="py-8">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial p-5 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <PetAvatar
            imageUrl={species.imageUrl}
            name={pet.nickname}
            stageLevel={pet.currentStage}
            accentHex={species.themeColorHex}
            equippedDecorId={pet.equippedDecorId}
            size="sm"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                心光萌宠 · {species.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{stage.stageName} Lv.{pet.level}</span>
              <span aria-hidden="true">·</span>
              <span>心光值 {lightPoints}</span>
              <span aria-hidden="true">·</span>
              <span>今日精读 {quota.readRewardCount}/{quota.readRewardLimit}</span>
            </div>

            <h2
              id="home-pet-status-heading"
              className="mt-1 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)] truncate"
            >
              {pet.nickname} · {pet.title}
            </h2>

            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-1">
              “{greeting}”
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/checkin"
            className="inline-flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50 transition-colors whitespace-nowrap min-h-[44px]"
          >
            每日打卡
          </Link>
          <Link
            to="/pet"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors whitespace-nowrap min-h-[44px]"
          >
            <span>去陪陪它</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
