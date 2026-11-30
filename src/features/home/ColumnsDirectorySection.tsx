import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ColumnCard } from '../../components/cards/ColumnCard';
import { ColumnCategory } from '../../types';

interface ColumnsDirectorySectionProps {
  columns: ColumnCategory[];
}

export function ColumnsDirectorySection({ columns }: ColumnsDirectorySectionProps) {
  return (
    <section aria-labelledby="twelve-columns-heading" className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
            内容版图
          </p>
          <h2
            id="twelve-columns-heading"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
          >
            十二大内容栏目
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            从晨间微光到睡前故事，按此刻的心境挑选一栏安静读下去。
          </p>
        </div>

        <Link
          to="/columns"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <span>查看全部栏目</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {columns.map((column, index) => (
          <ColumnCard key={column.id} column={column} index={index} />
        ))}
      </div>
    </section>
  );
}
