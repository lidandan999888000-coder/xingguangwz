import { ApiResponse } from '../../types';
import { MOCK_DATA_NOTICE } from './mockData';

export interface RequestOptions {
  delayMs?: number;
  simulateError?: boolean;
  errorMessage?: string;
}

/**
 * 统一请求封装层：
 * V1.0 阶段以异步 Mock 响应模拟网络请求；
 * 后续阶段将无缝切换为对 Cloudflare Workers + Hono REST API 的标准 fetch 调用。
 */
export async function requestMockApi<T>(
  resolver: () => T,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    delayMs = 220,
    simulateError = false,
    errorMessage = '暂时无法读取内容，请检查网络后重试。',
  } = options;

  await new Promise((resolve) => setTimeout(resolve, delayMs));

  if (simulateError) {
    throw new Error(errorMessage);
  }

  return {
    data: resolver(),
    isMock: true,
    sourceLabel: MOCK_DATA_NOTICE,
    timestamp: new Date().toISOString(),
  };
}
