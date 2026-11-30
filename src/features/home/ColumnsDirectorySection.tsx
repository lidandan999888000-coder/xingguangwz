import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ColumnCard } from '../../components/cards/ColumnCard';
import { UiSectionHeader } from '../../components/ui';
import { ColumnCategory } from '../../types';

interface ColumnsDirectorySectionProps {
  columns: ColumnCategory[];
}

export function ColumnsDirectorySection({ columns }: ColumnsDirectorySectionProps) {
  return (
    <section aria-labelledby="twelve-columns-heading" className="py-10 sm:py-12 border-t border-[var(--border-hairline)]">
      <UiSectionHeader
        kicker="内容版图"
        title="十二大内容栏目"
        titleId="twelve-columns-heading"
        description="从晨间微光到睡前故事，按此刻的心境挑选一栏安静读下去。"
        action={
          <Link
            to="/columns"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>查看全部栏目</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {columns.map((column, index) => (
          <ColumnCard key={column.id} column={column} index={index} />
        ))}
      </div>
    </section>
  );
}
