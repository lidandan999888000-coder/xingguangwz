import { CheckCircle2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePetCompanion } from '../hooks/usePetCompanion';

export function CheckinPage() {
  const { dashboard, recordDailyCheckin } = usePetCompanion();
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const checkedToday = dashboard?.checkedInToday ?? false;
  const checkinDays = dashboard?.checkinDays ?? 0;

  const handleCheckin = async () => {
    if (checkedToday || submitting) return;
    setSubmitting(true);
    try {
      const res = await recordDailyCheckin();
      setFeedbackMsg(res.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-8 sm:py-12 max-w-3xl mx-auto space-y-8">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
          每日阅读打卡 · 阶段二原型联动
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          记录今天的一点阅读微光
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          完成每日阅读打卡可立即获得心光值与萌宠成长经验，并计入宠物进化所需的累计打卡天数。
        </p>
      </header>

      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            累计有效打卡：<strong className="text-[var(--text-primary)]">{checkinDays} 天</strong>
            <span className="mx-2" aria-hidden="true">·</span>
            当前心光值：<strong className="text-[var(--text-primary)]">{dashboard?.lightPoints ?? 0}</strong>
          </p>
          <h2 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
            {checkedToday ? '今日已完成阅读微光打卡' : '今天还没记录阅读足迹'}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            {feedbackMsg
              ? feedbackMsg
              : checkedToday
              ? '愿今天的几分钟阅读，为你和萌宠留下一份温和的平静。'
              : '点击打卡即可领取心光值 +30，若已领养萌宠还将同步获得经验 +25。'}
          </p>
        </div>

        <button
          type="button"
          disabled={checkedToday || submitting}
          onClick={() => void handleCheckin()}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[48px] ${
            checkedToday
              ? 'border border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] cursor-default'
              : 'bg-[var(--accent-sage)] text-white hover:bg-[var(--accent-sage-hover)] cursor-pointer'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>{checkedToday ? '今日已打卡' : submitting ? '正在记录...' : '完成今日打卡'}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
          <h3 className="font-editorial text-lg font-medium text-[var(--text-primary)]">
            打卡与萌宠联动说明
          </h3>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-[1.8]">
          当前打卡状态保存于本地浏览器原型存储中，下一阶段接入 Cloudflare Workers + D1 后将与用户邮箱账号绑定并支持跨设备同步。
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-5">
          <Link
            to="/pet"
            className="text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4"
          >
            前往心光萌宠小屋
          </Link>
          <Link
            to="/"
            className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
          >
            回到首页继续阅读
          </Link>
        </div>
      </div>
    </div>
  );
}
