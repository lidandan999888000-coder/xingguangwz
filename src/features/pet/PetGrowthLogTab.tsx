import { EmptyState } from '../../components/common/StateFeedback';
import { UiCard } from '../../components/ui';
import { PetGrowthLog } from '../../types';

const EVENT_LABEL: Record<PetGrowthLog['eventType'], string> = {
  adopt: '初次相遇',
  read: '阅读点亮',
  checkin: '每日打卡',
  interact: '日常陪伴',
  level_up: '等级提升',
  evolve: '阶段进化',
  decor: '装扮更换',
};

function formatTimeLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${date.getMonth() + 1}月${date.getDate()}日 ${hh}:${mm}`;
}

export function PetGrowthLogTab({ logs }: { logs: PetGrowthLog[] }) {
  if (logs.length === 0) {
    return (
      <EmptyState
        title="还没有陪伴手账记录"
        description="陪萌宠互动一次，或者读完一篇文章，这里就会留下温暖的时间足迹。"
      />
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <UiCard
          key={log.id}
          tone="elevated"
          padding="sm"
          radius="md"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
            <span className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] whitespace-nowrap shrink-0">
              {EVENT_LABEL[log.eventType]}
            </span>
            <p className="text-sm text-[var(--text-primary)] leading-snug">
              {log.summary}
            </p>
          </div>
          <span className="text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap shrink-0">
            {formatTimeLabel(log.createdAt)}
          </span>
        </UiCard>
      ))}
    </div>
  );
}
