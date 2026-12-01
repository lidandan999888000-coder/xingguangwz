import { useOutletContext } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/common/StateFeedback';
import { BedtimeReadingSection } from '../features/home/BedtimeReadingSection';
import { ColumnsDirectorySection } from '../features/home/ColumnsDirectorySection';
import { DailyMoodAndQuoteSection } from '../features/home/DailyMoodAndQuoteSection';
import { FeaturedStoriesSection } from '../features/home/FeaturedStoriesSection';
import { HomeSanctuaryHero } from '../features/home/HomeSanctuaryHero';
import { HomeTopicsSection } from '../features/home/HomeTopicsSection';
import { LightMomentSection } from '../features/home/LightMomentSection';
import { MorningBreakfastSection } from '../features/home/MorningBreakfastSection';
import { RandomSurpriseBanner } from '../features/home/RandomSurpriseBanner';
import { useAsyncData } from '../hooks/useAsyncData';
import { MainLayoutOutletContext } from '../layouts/MainLayout';
import { articleService, columnService, dailyService } from '../services/api';

export function HomePage() {
  const { openSurpriseModal } = useOutletContext<MainLayoutOutletContext>();

  const homeQuery = useAsyncData(async () => {
    const [feedRes, columnsRes, quoteRes, topicsRes, aestheticsRes] = await Promise.all([
      articleService.getHomeFeed(),
      columnService.getAllColumns(),
      dailyService.getTodayQuote(),
      dailyService.getTopics(),
      articleService.getArticlesByColumn('life-aesthetics'),
    ]);

    return {
      data: {
        feed: feedRes.data,
        columns: columnsRes.data,
        quote: quoteRes.data,
        topics: topicsRes.data,
        extraMorning: aestheticsRes.data[0],
      },
      isMock: true as const,
      sourceLabel: feedRes.sourceLabel,
      timestamp: feedRes.timestamp,
    };
  }, []);

  if (homeQuery.status === 'loading') {
    return (
      <div className="space-y-10 py-6">
        <LoadingSkeleton variant="hero" />
        <LoadingSkeleton variant="cards" rows={3} />
      </div>
    );
  }

  if (homeQuery.status === 'error') {
    return (
      <div className="py-12">
        <ErrorState
          message={homeQuery.errorMessage ?? undefined}
          onRetry={homeQuery.retry}
        />
      </div>
    );
  }

  if (homeQuery.status === 'empty' || !homeQuery.data) {
    return (
      <div className="py-12">
        <EmptyState
          title="今日期刊正在整理中"
          description="请稍后刷新页面，或前往十二大栏目浏览往期温暖故事。"
        />
      </div>
    );
  }

  const { feed, columns, quote, topics, extraMorning } = homeQuery.data;

  return (
    <div>
      <HomeSanctuaryHero morningArticle={feed.morningBreakfast} />
      <MorningBreakfastSection
        article={feed.morningBreakfast}
        extraMorningArticle={extraMorning}
        sideStories={feed.featuredStories.slice(0, 2)}
      />
      <DailyMoodAndQuoteSection quote={quote} />
      <ColumnsDirectorySection columns={columns} />
      <FeaturedStoriesSection articles={feed.featuredStories} />
      <LightMomentSection articles={feed.lightMoments} />
      <BedtimeReadingSection articles={feed.bedtimeReads} />
      <HomeTopicsSection topics={topics} />
      <RandomSurpriseBanner onOpenSurprise={openSurpriseModal} />
    </div>
  );
}
