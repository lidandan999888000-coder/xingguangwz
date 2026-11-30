import { useEffect, useRef, useState } from 'react';
import { PetActionFeedback } from '../types';
import { usePetCompanion } from './usePetCompanion';

const DEMO_DWELL_SECONDS = 12;
const REQUIRED_SCROLL_RATIO = 0.52;

export interface ReadingRewardState {
  activeSeconds: number;
  requiredSeconds: number;
  reachedDepth: boolean;
  alreadyRewardedToday: boolean;
  rewardResult: PetActionFeedback | null;
  submitting: boolean;
}

export function useReadingReward(articleId?: string, articleTitle?: string): ReadingRewardState {
  const { dashboard, recordValidArticleRead } = usePetCompanion();
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [reachedDepth, setReachedDepth] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rewardResult, setRewardResult] = useState<PetActionFeedback | null>(null);
  const triggeredRef = useRef(false);

  const alreadyRewardedToday = Boolean(
    articleId && dashboard?.quota.rewardedArticleIds.includes(articleId)
  );

  useEffect(() => {
    setActiveSeconds(0);
    setReachedDepth(false);
    setRewardResult(null);
    setSubmitting(false);
    triggeredRef.current = false;
  }, [articleId]);

  // 仅当页面处于前台可见状态时累计有效阅读秒数
  useEffect(() => {
    if (!articleId || alreadyRewardedToday || rewardResult) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveSeconds((prev) => Math.min(DEMO_DWELL_SECONDS, prev + 1));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [articleId, alreadyRewardedToday, rewardResult]);

  // 监听滚动进度，确保不是停留在顶部刷时长
  useEffect(() => {
    if (!articleId || alreadyRewardedToday) return;

    const checkScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 120) {
        setReachedDepth(true);
        return;
      }
      const ratio = window.scrollY / docHeight;
      if (ratio >= REQUIRED_SCROLL_RATIO) {
        setReachedDepth(true);
      }
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, [articleId, alreadyRewardedToday]);

  // 同时满足可见停留时长 + 阅读深度，自动记一次有效阅读
  useEffect(() => {
    if (
      !articleId ||
      !articleTitle ||
      alreadyRewardedToday ||
      triggeredRef.current ||
      activeSeconds < DEMO_DWELL_SECONDS ||
      !reachedDepth
    ) {
      return;
    }

    triggeredRef.current = true;
    setSubmitting(true);
    void recordValidArticleRead(articleId, articleTitle)
      .then((feedback) => {
        setRewardResult(feedback);
      })
      .catch(() => {
        triggeredRef.current = false;
      })
      .finally(() => {
        setSubmitting(false);
      });
  }, [
    activeSeconds,
    alreadyRewardedToday,
    articleId,
    articleTitle,
    reachedDepth,
    recordValidArticleRead,
  ]);

  return {
    activeSeconds,
    requiredSeconds: DEMO_DWELL_SECONDS,
    reachedDepth,
    alreadyRewardedToday,
    rewardResult,
    submitting,
  };
}
