import { useCallback, useEffect, useState } from 'react';
import { ApiResponse, AsyncState } from '../types';

export function useAsyncData<T>(
  fetcher: () => Promise<ApiResponse<T>>,
  deps: ReadonlyArray<unknown> = [],
  isEmptyCheck?: (data: T) => boolean
) {
  const [state, setState] = useState<AsyncState<T>>({
    status: 'loading',
    data: null,
    errorMessage: null,
    isMock: true,
  });

  const execute = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      status: 'loading',
      errorMessage: null,
    }));
    try {
      const response = await fetcher();
      const empty = isEmptyCheck ? isEmptyCheck(response.data) : false;
      setState({
        status: empty ? 'empty' : 'success',
        data: response.data,
        errorMessage: null,
        isMock: response.isMock,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '加载内容时出现了一点小状况，请稍后重试。';
      setState({
        status: 'error',
        data: null,
        errorMessage: message,
        isMock: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void execute();
  }, [execute]);

  return {
    ...state,
    retry: execute,
  };
}
