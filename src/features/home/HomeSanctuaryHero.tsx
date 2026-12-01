import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  HeartHandshake,
  NotebookPen,
  Sparkles,
} from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PetRoomScene } from '../../components/pet/PetRoomScene';
import { UiLinkButton, UiProgressBar } from '../../components/ui';
import { usePersonalJournal } from '../../hooks/usePersonalJournal';
import { usePetAnimController } from '../../hooks/usePetAnimController';
import { usePetCompanion } from '../../hooks/usePetCompanion';
import { MOOD_OPTIONS } from '../../services/localJournalService';
import { ArticleItem } from '../../types';
import { formatReadMinutes, getGreetingPeriod } from '../../utils/format';

interface HomeSanctuaryHeroProps {
  morningArticle: ArticleItem;
}

const HERO_SANCTUARY_BG = '/src/assets/images/hero_sanctuary_morning_1796057530596.jpg';

export function HomeSanctuaryHero({ morningArticle }: HomeSanctuaryHeroProps) {
  const { dashboard, petCompanion } = usePetCompanion();
  const { todayMood, setTodayMood } = usePersonalJournal();
  const [tapFeedback, setTapFeedback] = useState<string | null>(null);
  const [tapping, setTapping] = useState(false);

  const pet = dashboard?.pet ?? null;
  const previewSpecies =
    (pet
      ? dashboard?.speciesList.find((s) => s.id === pet.speciesId)
      : dashboard?.speciesList[0]) ?? null;

  const anim = usePetAnimController({
    attributes: pet?.attributes,
    currentStage: pet?.currentStage ?? 1,
  });

  const greeting = getGreetingPeriod();
  const todayMoodMeta = MOOD_OPTIONS.find((m) => m.key === todayMood);

  const handlePortalTap = async () => {
    if (!pet || tapping) return;
    setTapping(true);
    anim.triggerAnim('pet');
    try {
      const res = await petCompanion();
      setTapFeedback(res.message);
    } catch {
      // 若每日摸摸上限已满或出错，仍保留温柔动画反馈
      setTapFeedback(`${pet.nickname} 开心地蹭了蹭你的手心。`);
    } finally {
      setTapping(false);
    }
  };

  const stageInfo =
    previewSpecies?.stages.find((st) => st.stageLevel === (pet?.currentStage ?? 1)) ??
    previewSpecies?.stages[0];

  const speechText = tapFeedback
    ? tapFeedback
    : todayMoodMeta
    ? todayMoodMeta.companionReply
    : pet && previewSpecies
    ? previewSpecies.greetings[pet.level % previewSpecies.greetings.length]
    : '早安呀，选一位小伙伴陪你一起读书写字吧。';

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="sanctuary-hero-heading"
        className="relative overflow-hidden rounded-[32px] border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] mt-4 sm:mt-6 card-editorial"
      >
        {/* 2D 治愈系晨窗阅读环境氛围底图 */}
        <img
          src={HERO_SANCTUARY_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-22 dark:opacity-14 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[var(--bg-canvas)]/94 via-[var(--bg-canvas)]/86 to-[var(--bg-apricot-soft)]/78 dark:from-[var(--bg-canvas)]/95 dark:via-[var(--bg-canvas)]/90 dark:to-[var(--bg-surface)]/88 pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center p-6 sm:p-9 lg:p-11">
          {/* 左侧：期刊问候、品牌宣言、今日心境选择、主阅读动作 */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                <span className="font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  {greeting}
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-muted)]">{morningArticle.issueNumber}</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-muted)]">每日微光生活杂志</span>
              </div>

              <Link
                to="/checkin"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap min-h-[36px]"
              >
                {dashboard?.checkedInToday ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>今日已打卡（{dashboard.checkinDays} 天）</span>
                  </>
                ) : (
                  <>
                    <CalendarCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>今日阅读打卡</span>
                  </>
                )}
              </Link>
            </div>

            <div className="space-y-3">
              <h1
                id="sanctuary-hero-heading"
                className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--text-primary)] leading-[1.24] tracking-tight"
              >
                每天一点光，
                <br className="hidden sm:inline" />
                照亮平凡生活。
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.82] max-w-xl">
                放慢屏幕前的呼吸，读一篇有温度的好文章，再和桌角的小家伙说一句今天的心情。
              </p>
            </div>

            {/* 今日即时心境记录（真实保存并触发宠物回应） */}
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                此刻的心情怎么样？（点选即可同步记入微光日记）
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {MOOD_OPTIONS.map((item) => {
                  const selected = todayMood === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setTodayMood(item.key);
                        setTapFeedback(null);
                      }}
                      className={`btn-tactile inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer border min-h-[36px] ${
                        selected
                          ? 'text-white border-transparent shadow-xs'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]/90 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-sage)]/50'
                      }`}
                      style={selected ? { backgroundColor: item.accentHex } : undefined}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: selected ? '#FFFFFF' : item.accentHex }}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 今日晨读导引条与双动作入口 */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <UiLinkButton to={`/articles/${morningArticle.id}`} variant="primary" size="lg">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>开始今日晨读</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </UiLinkButton>

              <UiLinkButton to="/diary" variant="secondary" size="lg">
                <NotebookPen className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                <span>写一篇微光日记</span>
              </UiLinkButton>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-warm)] shrink-0" aria-hidden="true" />
              <span>晨读推荐：</span>
              <Link
                to={`/articles/${morningArticle.id}`}
                className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-sage-ink)] dark:hover:text-[var(--accent-sage)] hover:underline underline-offset-4 truncate max-w-[260px] sm:max-w-sm"
              >
                《{morningArticle.title}》
              </Link>
              <span>· {formatReadMinutes(morningArticle.readMinutes)}</span>
            </div>
          </div>

          {/* 右侧：拱形窗景宠物客厅微缩入口 */}
          <div className="lg:col-span-5">
            {previewSpecies ? (
              <PetRoomScene
                compactPortal
                species={previewSpecies}
                petName={pet?.nickname ?? previewSpecies.name}
                stageLevel={pet?.currentStage ?? 1}
                previousStageLevel={anim.evolveFromStage}
                equippedDecorId={pet?.equippedDecorId}
                animState={anim.animState}
                animTick={anim.animTick}
                isBlinking={anim.isBlinking}
                isSleeping={anim.isSleeping}
                lookTarget={anim.lookTarget}
                autonomousCue={anim.autonomousCue}
                moodProfile={anim.moodProfile}
                activeFood={anim.activeFood}
                activeToy={anim.activeToy}
                speechText={speechText}
                busy={tapping}
                onTapPet={pet ? () => void handlePortalTap() : undefined}
                onPointerMove={anim.updateLookFromPointer}
                onPointerLeave={anim.clearLook}
                topLeftSlot={
                  <div className="rounded-full bg-[var(--bg-surface-elevated)]/92 backdrop-blur-sm border border-[var(--border-hairline)] px-3 py-1 text-[11px] font-medium text-[var(--text-primary)] tabular-nums shadow-xs">
                    {pet ? `${pet.nickname} · Lv.${pet.level} ${stageInfo?.stageName ?? ''}` : '待领养小伙伴'}
                  </div>
                }
                topRightSlot={
                  dashboard && (
                    <Link
                      to="/pet"
                      className="rounded-full bg-[var(--bg-surface-elevated)]/92 backdrop-blur-sm border border-[var(--border-hairline)] px-3 py-1 text-[11px] font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:border-[var(--accent-sage)]/55 transition-colors tabular-nums shadow-xs inline-flex items-center gap-1"
                    >
                      <span>心光值 {dashboard.lightPoints}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </Link>
                  )
                }
                bottomSlot={
                  dashboard && (
                    <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/92 backdrop-blur-sm border border-[var(--border-hairline)] px-4 py-3 space-y-2 shadow-xs">
                      {pet ? (
                        <>
                          <UiProgressBar
                            label="今日精读记光"
                            valueLabel={`${dashboard.quota.readRewardCount}/${dashboard.quota.readRewardLimit} 篇`}
                            value={dashboard.quota.readRewardCount}
                            max={dashboard.quota.readRewardLimit}
                            tone="sage"
                            height="sm"
                          />
                          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-0.5">
                            <span>轻触宠物即可温柔抚摸</span>
                            <Link
                              to="/pet"
                              className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
                            >
                              进入完整小屋
                            </Link>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                            <HeartHandshake className="w-4 h-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                            <span>领养专属阅读伙伴</span>
                          </div>
                          <UiLinkButton to="/pet" variant="primary" size="sm">
                            去挑选
                          </UiLinkButton>
                        </div>
                      )}
                    </div>
                  )
                }
              />
            ) : null}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
