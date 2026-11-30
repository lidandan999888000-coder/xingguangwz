import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/StateFeedback';

export function NotFoundPage() {
  return (
    <div className="py-16">
      <EmptyState
        title="这一页似乎走散了"
        description="没有找到你访问的页面，不妨回到心光日记首页看看今日精神早餐。"
        action={
          <Link
            to="/"
            className="rounded-lg bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)] transition-colors min-h-[44px] inline-flex items-center"
          >
            回到首页
          </Link>
        }
      />
    </div>
  );
}
