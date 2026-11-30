import { ApiResponse, DailyQuote, TopicCollection } from '../../types';
import { requestMockApi, RequestOptions } from './client';
import { MOCK_DAILY_QUOTE, MOCK_TOPICS } from './mockData';

export const dailyService = {
  async getTodayQuote(options?: RequestOptions): Promise<ApiResponse<DailyQuote>> {
    return requestMockApi(() => MOCK_DAILY_QUOTE, options);
  },

  async getTopics(options?: RequestOptions): Promise<ApiResponse<TopicCollection[]>> {
    return requestMockApi(() => MOCK_TOPICS, options);
  },
};
