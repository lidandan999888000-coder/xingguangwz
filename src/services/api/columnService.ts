import { ApiResponse, ColumnCategory, ColumnSlug } from '../../types';
import { requestMockApi, RequestOptions } from './client';
import { MOCK_COLUMNS } from './mockData';

export const columnService = {
  async getAllColumns(options?: RequestOptions): Promise<ApiResponse<ColumnCategory[]>> {
    return requestMockApi(() => MOCK_COLUMNS, options);
  },

  async getColumnBySlug(
    slug: ColumnSlug | string,
    options?: RequestOptions
  ): Promise<ApiResponse<ColumnCategory | null>> {
    return requestMockApi(
      () => MOCK_COLUMNS.find((col) => col.slug === slug) ?? null,
      options
    );
  },
};
