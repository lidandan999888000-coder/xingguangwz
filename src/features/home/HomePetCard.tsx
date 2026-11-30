import { ArrowRight, CalendarCheck2, CheckCircle2, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PetAvatar } from '../../components/pet/PetAvatar';
import { UiCard, UiLinkButton, UiProgressBar } from '../../components/ui';
import { usePetCompanion } from '../../hooks/usePetCompanion';

export function HomePetCard() {
  const { dashboard, loading } = usePetCompanion();

  if (loading || !dashboard) {
    return null;
  }

  const { pet, speciesList, quota, lightPoints, checkedInToday, checkinDays } = dashboard;

  if (!pet) {
    return (
      <section aria-labelledby="home-pet-invite-heading" className="py-5 sm:py-6">
        <UiCard
          tone="sage"
          padding="md"
          radius="lg"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl border border-[var(--accent-sage)]/25 bg-[var(--bg-surface-elevated)] flex items-center justify-center text-[var(--accent-sage)] shrink-0 shadow-xs">
              <HeartHandshake className="w-6 h-6" strokeWidth={1.65} aria-hidden="true" />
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
                暖心小狐狸、云朵兔兔、团团熊猫等 6 位伙伴等你挑选，阅读与打卡就能伴它成长。
              </p>
            </div>
          </div>

          <UiLinkButton to="/pet" variant="primary" size="md">
            <span>挑选萌宠</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </UiLinkButton>
        </UiCard>
      </section>
    );
  }

  const species = speciesList.find((s) => s.id === pet.speciesId) ?? speciesList[0];
  const stage =
    species.stages.find((st) => st.stageLevel === pet.currentStage) ?? species.stages[0];
  const greeting = species.greetings[pet.level % species.greetings.length];

  return (
    <section aria-labelledby="home-pet-status-heading" className="py-5 sm:py-6">
      <UiCard tone="elevated" padding="md" radius="lg" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="rounded-2xl p-1 shrink-0"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${species.themeColorHex}22 0%, transparent 72%)`,
              }}
            >
              <PetAvatar
                speciesId={pet.speciesId}
                imageUrl={species.imageUrl}
                name={pet.nickname}
                stageLevel={pet.currentStage}
                accentHex={species.themeColorHex}
                equippedDecorId={pet.equippedDecorId}
                size="sm"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  今日书桌陪伴 · {species.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{stage.stageName} Lv.{pet.level}</span>
                <span aria-hidden="true">·</span>
                <span>心光值 {lightPoints}</span>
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

          <div className="flex items-center gap-2.5 shrink-0">
            <UiLinkButton
              to="/checkin"
              variant={checkedInToday ? 'soft' : 'secondary'}
              size="md"
            >
              {checkedInToday ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                  <span>今日已打卡</span>
                </>
              ) : (
                <>
                  <CalendarCheck2 className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                  <span>每日打卡</span>
                </>
              )}
            </UiLinkButton>

            <UiLinkButton to="/pet" variant="primary" size="md">
              <span>去陪陪它</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </UiLinkButton>
          </div>
        </div>

        {/* Finch 风格日常微光节奏条：精读进度 + 饱腹/快乐 + 累计打卡 */}
        <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <UiProgressBar
            label="今日精读记光"
            valueLabel={`${quota.readRewardCount} / ${quota.readRewardLimit} 篇`}
            value={quota.readRewardCount}
            max={quota.readRewardLimit}
            tone="sage"
            height="sm"
          />
          <UiProgressBar
            label="伙伴快乐心情"
            valueLabel={`${pet.attributes.mood}%`}
            value={pet.attributes.mood}
            max={100}
            tone="apricot"
            height="sm"
          />
          <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[var(--text-secondary)] tabular-nums">
            <span>
              饱腹 <strong className="text-[var(--text-primary)]">{pet.attributes.hunger}</strong>
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span>
              累计打卡 <strong className="text-[var(--text-primary)]">{checkinDays} 天</strong>
            </span>
            <Link
              to="/pet"
              className="text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] font-medium hover:underline underline-offset-4 whitespace-nowrap"
            >
              查看任务
            </Link>
          </div>
        </div>
      </UiCard>
    </section>
  );
}
