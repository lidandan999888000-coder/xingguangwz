import { Award, CalendarDays, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { UiButton, UiCard, UiLinkButton, UiProgressBar } from '../components/ui';
import { usePetCompanion } from '../hooks/usePetCompanion';

const WEEKDAY_HEADERS = ['一', '二', '三', '四', '五', '六', '日'];
const CHECKIN_GARDEN_SCENE = '/src/assets/images/checkin_garden_scene_1796057531795.jpg';

const MILESTONES = [
  { days: 1, title: '初见微光', note: '开启每日阅读的第一份记录' },
  { days: 3, title: '晨读成习', note: '让安静阅读成为日常节奏' },
  { days: 7, title: '温暖同行', note: '与心光萌宠相伴满七天' },
  { days: 14, title: '静水深流', note: '两周的文字沉淀与情绪疗愈' },
  { days: 30, title: '心光长明', note: '三十天不断积累的温柔力量' },
];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CheckinPage() {
  const { dashboard, recordDailyCheckin } = usePetCompanion();
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [justStamped, setJustStamped] = useState(false);

  const checkedToday = dashboard?.checkedInToday ?? false;
  const checkinDays = dashboard?.checkinDays ?? 0;

  const calendarInfo = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const todayKey = toDateKey(now);

    // 仅从真实记录的打卡日志与今日打卡状态汇总已打卡日期，绝不伪造历史记录
    const checkedDates = new Set<string>();
    if (checkedToday) {
      checkedDates.add(todayKey);
    }
    for (const log of dashboard?.growthLogs ?? []) {
      if (log.eventType === 'checkin' && log.createdAt) {
        const dt = new Date(log.createdAt);
        if (!Number.isNaN(dt.getTime())) {
          checkedDates.add(toDateKey(dt));
        }
      }
    }

    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const mondayOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{
      day: number | null;
      dateKey?: string;
      isToday?: boolean;
      isChecked?: boolean;
    }> = [];

    for (let i = 0; i < mondayOffset; i++) {
      cells.push({ day: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      const dateKey = toDateKey(dateObj);
      cells.push({
        day: d,
        dateKey,
        isToday: dateKey === todayKey,
        isChecked: checkedDates.has(dateKey),
      });
    }

    return {
      monthTitle: `${year}年${month + 1}月`,
      todayLabel: `${month + 1}月${now.getDate()}日`,
      cells,
    };
  }, [checkedToday, dashboard?.growthLogs]);

  const handleCheckin = async () => {
    if (checkedToday || submitting) return;
    setSubmitting(true);
    try {
      const res = await recordDailyCheckin();
      setFeedbackMsg(res.message);
      setJustStamped(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="py-6 sm:py-10 max-w-5xl mx-auto space-y-8">
        {/* 一、花园点亮仪式横幅 */}
        <section className="relative overflow-hidden rounded-[30px] border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                  <span className="font-semibold text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                    每日阅读仪式 · 心光花园
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{calendarInfo.todayLabel}</span>
                </div>

                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                  {checkedToday ? '今日已点亮一盏阅读微光' : '记录今天的一点阅读微光'}
                </h1>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.82] max-w-xl">
                  {feedbackMsg
                    ? feedbackMsg
                    : checkedToday
                    ? '愿今天的几分钟阅读，为你和萌宠留下一份温和的平静。'
                    : '点击完成今日打卡，即可立即领取心光值 +30；若已领养萌宠还将同步获得成长经验 +25。'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-hairline)]">
                <div className="flex items-center gap-5 text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                  <span>
                    累计打卡 <strong className="text-[var(--text-primary)]">{checkinDays} 天</strong>
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span>
                    心光值 <strong className="text-[var(--text-primary)]">{dashboard?.lightPoints ?? 0}</strong>
                  </span>
                </div>

                <motion.div
                  animate={justStamped ? { scale: [1, 1.06, 1] } : undefined}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                >
                  <UiButton
                    variant={checkedToday ? 'soft' : 'primary'}
                    size="lg"
                    disabled={checkedToday || submitting}
                    onClick={() => void handleCheckin()}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{checkedToday ? '今日已打卡' : submitting ? '正在点亮...' : '完成今日打卡'}</span>
                  </UiButton>
                </motion.div>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[210px] lg:min-h-[280px] bg-[var(--bg-surface)]">
              <img
                src={CHECKIN_GARDEN_SCENE}
                alt="新芽盆栽与温柔发光的纸灯笼"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {checkedToday && (
                <motion.div
                  initial={justStamped ? { scale: 0.75, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="absolute bottom-4 right-4 rounded-2xl bg-[var(--bg-surface-elevated)]/92 backdrop-blur-sm border border-[var(--accent-sage)]/45 px-3.5 py-2 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] shadow-sm inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
                  <span>今日微光印章 · 已点亮</span>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* 二、日历月视图与五阶连续打卡里程碑 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <UiCard tone="elevated" padding="md" radius="lg" className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {calendarInfo.monthTitle} · 阅读足迹
                </h2>
              </div>
              <span className="text-xs text-[var(--text-muted)]">
                绿色标记为已打卡日
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[var(--text-muted)]">
              {WEEKDAY_HEADERS.map((wd) => (
                <div key={wd} className="py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {calendarInfo.cells.map((cell, idx) =>
                cell.day === null ? (
                  <div key={`empty-${idx}`} className="h-10" aria-hidden="true" />
                ) : (
                  <div
                    key={cell.dateKey}
                    aria-label={`${cell.dateKey}${cell.isChecked ? ' 已打卡' : ''}`}
                    className={`h-10 rounded-xl flex items-center justify-center text-xs font-medium tabular-nums transition-colors ${
                      cell.isChecked
                        ? 'bg-[var(--accent-sage)] text-white font-semibold shadow-xs'
                        : cell.isToday
                        ? 'border border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/50 text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] font-semibold'
                        : 'bg-[var(--bg-surface)]/65 text-[var(--text-secondary)]'
                    }`}
                  >
                    {cell.day}
                  </div>
                )
              )}
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              日历仅展示本设备真实记录的打卡日期；若已领养萌宠，每次打卡都会同步计入成长天数。
            </p>
          </UiCard>

          <div className="lg:col-span-5 space-y-6">
            <UiCard tone="elevated" padding="md" radius="lg" className="space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-semibold text-[var(--text-primary)]">
                  累计微光里程碑
                </h2>
              </div>

              <div className="space-y-2.5">
                {MILESTONES.map((ms) => {
                  const reached = checkinDays >= ms.days;
                  return (
                    <div
                      key={ms.days}
                      className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                        reached
                          ? 'border-[var(--accent-sage)]/45 bg-[var(--accent-sage-soft)]/45'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/55'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                          {ms.days} 天 · {ms.title}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                          {ms.note}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                          reached
                            ? 'text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {reached ? '已达成' : `还差 ${ms.days - checkinDays} 天`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </UiCard>

            {dashboard && dashboard.dailyTasks.length > 0 && (
              <UiCard tone="soft" padding="md" radius="lg" className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
                    <h3 className="font-editorial text-base font-semibold text-[var(--text-primary)]">
                      今日阅读任务进度
                    </h3>
                  </div>
                  <Link
                    to="/pet"
                    className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
                  >
                    前往领奖
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {dashboard.dailyTasks.slice(0, 3).map((task) => (
                    <UiProgressBar
                      key={task.code}
                      label={task.title}
                      valueLabel={`${task.progress}/${task.target}`}
                      value={task.progress}
                      max={task.target}
                      tone="sage"
                      height="sm"
                    />
                  ))}
                </div>
              </UiCard>
            )}
          </div>
        </div>

        {/* 三、本地存储说明 */}
        <UiCard tone="soft" padding="md" radius="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
            <h3 className="font-editorial text-lg font-medium text-[var(--text-primary)]">
              打卡与萌宠联动说明
            </h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-[1.8]">
            当前打卡状态保存于本设备浏览器本地存储中，后续接入账号系统与 Cloudflare D1 后将支持跨设备同步。
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-5">
            <UiLinkButton to="/pet" variant="secondary" size="sm">
              前往心光萌宠小屋
            </UiLinkButton>
            <Link
              to="/"
              className="inline-flex items-center min-h-[40px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              回到首页继续阅读
            </Link>
          </div>
        </UiCard>
      </div>
    </MotionConfig>
  );
}
