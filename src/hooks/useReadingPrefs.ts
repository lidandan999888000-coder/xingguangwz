import { useCallback, useEffect, useState } from 'react';
import { ReadingFontSize } from '../types';

const FONT_SIZE_KEY = 'xinguang_reading_font_size';

export function useReadingPrefs() {
  const [fontSize, setFontSizeState] = useState<ReadingFontSize>(() => {
    if (typeof window === 'undefined') return 'standard';
    try {
      const saved = window.localStorage.getItem(FONT_SIZE_KEY);
      return saved === 'comfortable' ? 'comfortable' : 'standard';
    } catch {
      return 'standard';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(FONT_SIZE_KEY, fontSize);
    } catch {
      // 忽略存储异常
    }
  }, [fontSize]);

  const setFontSize = useCallback((size: ReadingFontSize) => {
    setFontSizeState(size);
  }, []);

  return { fontSize, setFontSize };
}
