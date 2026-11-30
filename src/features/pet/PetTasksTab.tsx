import { CheckCircle2 } from 'lucide-react';
import { UiButton, UiCard, UiLinkButton, UiProgressBar } from '../../components/ui';
import { PetDailyTask } from '../../types';

interface PetTasksTabProps {
  tasks: PetDailyTask[];
  busy: boolean;
  onClaim: (code: PetDailyTask['code']) => Promise<void>;
}

export function PetTasksTab({ tasks, busy, onClaim }: PetTasksTabProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--text-muted)]">
        通过真实阅读文章、每日打卡与陪伴互动完成任务，奖励将同步计入心光值与宠物经验。
      </p>

      <div className="space-y-3">
        {tasks.map((task) => {
          const isCompleted = task.progress >= task.target;
          const actionLink =
            task.code === 'daily_checkin'
              ? { to: '/checkin', label: '去打卡' }
              : task.code === 'read_1' || task.code === 'read_3'
              ? { to: '/', label: '去阅读' }
              : null;

          return (
            <UiCard
              key={task.code}
              tone={task.rewardClaimed ? 'soft' : 'elevated'}
              padding="sm"
              radius="md"
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium text-sm text-[var(--text-primary)]">
                    {task.title}
                  </h3>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                    {task.progress} / {task.target}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {task.description}
                </p>
                <UiProgressBar
                  value={task.progress}
                  max={task.target}
                  tone="sage"
                  height="sm"
                />
                <p className="text-xs text-[var(--text-muted)] tabular-nums">
                  奖励：心光值 +{task.rewardLightPoints} · 经验 +{task.rewardExp}
                </p>
              </div>

              <div className="shrink-0">
                {task.rewardClaimed ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] min-h-[40px] px-2 whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>已领取</span>
                  </span>
                ) : isCompleted ? (
                  <UiButton
                    size="sm"
                    disabled={busy}
                    onClick={() => void onClaim(task.code)}
                  >
                    领取奖励
                  </UiButton>
                ) : actionLink ? (
                  <UiLinkButton to={actionLink.to} variant="secondary" size="sm">
                    {actionLink.label}
                  </UiLinkButton>
                ) : (
                  <span className="inline-flex items-center text-xs text-[var(--text-muted)] px-2 min-h-[40px]">
                    进行中
                  </span>
                )}
              </div>
            </UiCard>
          );
        })}
      </div>
    </div>
  );
}
