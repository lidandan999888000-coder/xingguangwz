import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../../components/common/EditorialImage';
import { TopicCollection } from '../../types';

interface HomeTopicsSectionProps {
  topics: TopicCollection[];
}

export function HomeTopicsSection({ topics }: HomeTopicsSectionProps) {
  if (topics.length === 0) return null;

  return (
    <section
      aria-labelledby="home-topics-heading"
      className="py-10 sm:py-12 border-t border-[var(--border-hairline)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-xs font-medium text-[var(--accent-warm)]">
            策划辑录
          </p>
          <h2
            id="home-topics-heading"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]"
          >
            精选专题推荐
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            按生活季节与当下心境，把不同栏目的好文字编成一本小册子。
          </p>
        </div>

        <Link
          to="/topics"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <span>查看全部专题</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {topics.map((topic, index) => (
          <Link
            key={topic.id}
            to={`/columns/${topic.columnSlugs[0]}`}
            className="group card-editorial flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] overflow-hidden hover:border-[var(--accent-sage)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
          >
            {topic.coverImage && (
              <EditorialImage
                src={topic.coverImage}
                alt={topic.coverAlt ?? topic.title}
                titleFallback={topic.title}
                aspectClassName="aspect-[16/10]"
              />
            )}

            <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                  <span className="font-medium text-[var(--accent-warm)]">
                    专题 0{index + 1}
                  </span>
                  <span>收录 {topic.articleCount} 篇</span>
                </div>

                <h3 className="mt-2.5 font-editorial text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] transition-colors">
                  {topic.title}
                </h3>

                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {topic.subtitle}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                <span>进入关联栏目阅读</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
