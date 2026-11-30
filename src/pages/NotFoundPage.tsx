import { EmptyState } from '../components/common/StateFeedback';
import { UiLinkButton } from '../components/ui';

export function NotFoundPage() {
  return (
    <div className="py-16">
      <EmptyState
        title="这一页似乎走散了"
        description="没有找到你访问的页面，不妨回到心光日记首页看看今日精神早餐。"
        action={<UiLinkButton to="/">回到首页</UiLinkButton>}
      />
    </div>
  );
}
