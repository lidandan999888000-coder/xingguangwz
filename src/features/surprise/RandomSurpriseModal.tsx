import { ArrowRight, RefreshCw, Shuffle, X } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EditorialImage } from '../../components/common/EditorialImage';
import { UiButton } from '../../components/ui';
import { articleService } from '../../services/api';
import { ArticleItem } from '../../types';
import { formatReadMinutes } from '../../utils/format';

interface RandomSurpriseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RandomSurpriseModal({ isOpen, onClose }: RandomSurpriseModalProps) {
  const navigate = useNavigate();
  const [article, setArticle] = useState<ArticleItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const drawArticle = useCallback(async (excludeId?: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await articleService.getRandomSurprise(excludeId);
      setArticle(res.data);
    } catch {
      setErrorMsg('暂时未能抽取文章，请点击重抽再试一次。');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      void drawArticle();
    }
  }, [isOpen, drawArticle]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleReadNow = () => {
    if (!article) return;
    onClose();
    navigate(`/articles/${article.id}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="surprise-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 sm:p-7"
              style={{ boxShadow: 'var(--shadow-float)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[var(--border-hairline)] sm:hidden" />

              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                  <h2 id="surprise-modal-title">今日随机惊喜</h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="关闭随机惊喜弹窗"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="py-5 min-h-[210px] flex flex-col justify-center">
                {loading ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-36 w-full rounded-2xl bg-[var(--bg-surface)]" />
                    <div className="h-3.5 w-28 rounded bg-[var(--bg-surface)]" />
                    <div className="h-7 w-5/6 rounded bg-[var(--bg-surface)]" />
                    <div className="h-4 w-full rounded bg-[var(--bg-surface)]" />
                  </div>
                ) : errorMsg ? (
                  <p className="text-sm text-[var(--status-error)] text-center py-6">
                    {errorMsg}
                  </p>
                ) : article ? (
                  <div>
                    {article.coverImage && (
                      <div className="mb-4 rounded-2xl overflow-hidden border border-[var(--border-hairline)]">
                        <EditorialImage
                          src={article.coverImage}
                          alt={article.coverAlt}
                          titleFallback={article.title}
                          aspectClassName="aspect-[16/9]"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                      <span className="font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                        {article.columnName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatReadMinutes(article.readMinutes)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.author}</span>
                    </div>

                    <h3 className="mt-2.5 font-editorial text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                      {article.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {article.subtitle}
                    </p>

                    <p className="mt-2 text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)] text-center py-6">
                    暂无可抽取的示例文章。
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <UiButton
                  variant="secondary"
                  disabled={loading}
                  onClick={() => void drawArticle(article?.id)}
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>换一篇看看</span>
                </UiButton>

                <UiButton
                  variant="primary"
                  disabled={loading || !article}
                  onClick={handleReadNow}
                >
                  <span>立即进入阅读</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </UiButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
