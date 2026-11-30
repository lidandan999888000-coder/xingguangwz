import { CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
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
          const pct = Math.min(100, Math.round((task.progress / task.target) * 100));
          const actionLink =
            task.code === 'daily_checkin'
              ? { to: '/checkin', label: '去打卡' }
              : task.code === 'read_1' || task.code === 'read_3'
              ? { to: '/', label: '去阅读' }
              : null;

          return (
            <div
              key={task.code}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium text-sm text-[var(--text-primary)]">
                    {task.title}
                  </h3>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                    {task.progress} / {task.target}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {task.description}
                </p>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)] tabular-nums">
                  奖励：心光值 +{task.rewardLightPoints} · 经验 +{task.rewardExp}
                </p>
              </div>

              <div className="shrink-0">
                {task.rewardClaimed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] min-h-[40px] px-2">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>已领取</span>
                  </span>
                ) : isCompleted ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onClaim(task.code)}
                    className="rounded-lg bg-[var(--accent-sage)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-sage-hover)] disabled:opacity-50 transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
                  >
                    领取奖励
                  </button>
                ) : actionLink ? (
                  <Link
                    to={actionLink.to}
                    className="inline-flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors min-h-[40px] whitespace-nowrap"
                  >
                    {actionLink.label}
                  </Link>
                ) : (
                  <span className="text-xs text-[var(--text-muted)] px-2">进行中</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
