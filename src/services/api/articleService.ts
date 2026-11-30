import { ApiResponse, ArticleItem, ColumnSlug } from '../../types';
import { pickRandomItem } from '../../utils/format';
import { requestMockApi, RequestOptions } from './client';
import { MOCK_ARTICLES } from './mockData';

export interface HomeFeedPayload {
  morningBreakfast: ArticleItem;
  featuredStories: ArticleItem[];
  lightMoments: ArticleItem[];
  bedtimeReads: ArticleItem[];
}

export const articleService = {
  async getHomeFeed(options?: RequestOptions): Promise<ApiResponse<HomeFeedPayload>> {
    return requestMockApi(() => {
      const morningBreakfast =
        MOCK_ARTICLES.find((a) => a.sectionTag === 'morning') ?? MOCK_ARTICLES[0];
      const featuredStories = MOCK_ARTICLES.filter((a) => a.sectionTag === 'featured');
      const lightMoments = MOCK_ARTICLES.filter((a) => a.sectionTag === 'relax');
      const bedtimeReads = MOCK_ARTICLES.filter((a) => a.sectionTag === 'bedtime');

      return {
        morningBreakfast,
        featuredStories,
        lightMoments,
        bedtimeReads,
      };
    }, options);
  },

  async getArticlesByColumn(
    slug: ColumnSlug | 'all',
    options?: RequestOptions
  ): Promise<ApiResponse<ArticleItem[]>> {
    return requestMockApi(() => {
      if (slug === 'all') return MOCK_ARTICLES;
      return MOCK_ARTICLES.filter((article) => article.columnSlug === slug);
    }, options);
  },

  async getArticleById(
    id: string,
    options?: RequestOptions
  ): Promise<ApiResponse<ArticleItem | null>> {
    return requestMockApi(
      () => MOCK_ARTICLES.find((article) => article.id === id) ?? null,
      options
    );
  },

  async getRelatedArticles(
    currentId: string,
    columnSlug: ColumnSlug,
    limit = 3,
    options?: RequestOptions
  ): Promise<ApiResponse<ArticleItem[]>> {
    return requestMockApi(() => {
      const sameColumn = MOCK_ARTICLES.filter(
        (a) => a.id !== currentId && a.columnSlug === columnSlug
      );
      const others = MOCK_ARTICLES.filter(
        (a) => a.id !== currentId && a.columnSlug !== columnSlug
      );
      return [...sameColumn, ...others].slice(0, limit);
    }, options);
  },

  async searchArticles(
    query: string,
    columnSlug: ColumnSlug | 'all' = 'all',
    options?: RequestOptions
  ): Promise<ApiResponse<ArticleItem[]>> {
    return requestMockApi(() => {
      const normalized = query.trim().toLowerCase();
      return MOCK_ARTICLES.filter((article) => {
        const matchesColumn = columnSlug === 'all' || article.columnSlug === columnSlug;
        if (!matchesColumn) return false;
        if (!normalized) return true;
        return (
          article.title.toLowerCase().includes(normalized) ||
          article.subtitle.toLowerCase().includes(normalized) ||
          article.excerpt.toLowerCase().includes(normalized) ||
          article.columnName.toLowerCase().includes(normalized) ||
          article.author.toLowerCase().includes(normalized)
        );
      });
    }, options);
  },

  async getRandomSurprise(
    excludeId?: string,
    options?: RequestOptions
  ): Promise<ApiResponse<ArticleItem | null>> {
    return requestMockApi(
      () => pickRandomItem(MOCK_ARTICLES, excludeId, (a) => a.id),
      { delayMs: 180, ...options }
    );
  },
};
