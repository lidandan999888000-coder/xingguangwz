export function formatChineseDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (Number.isNaN(month) || Number.isNaN(day)) return isoDate;
  return `${year}年${month}月${day}日`;
}

export function formatReadMinutes(minutes: number): string {
  return `约 ${minutes} 分钟阅读`;
}

export function pickRandomItem<T>(items: T[], excludeId?: string, getId?: (item: T) => string): T | null {
  if (items.length === 0) return null;
  if (items.length === 1) return items[0];
  const pool =
    excludeId && getId
      ? items.filter((item) => getId(item) !== excludeId)
      : items;
  const targetPool = pool.length > 0 ? pool : items;
  const index = Math.floor(Math.random() * targetPool.length);
  return targetPool[index];
}

export function getGreetingPeriod(): string {
  const hour = new Date().getHours();
  if (hour < 11) return '早安，愿今日温和明亮';
  if (hour < 14) return '午安，留一盏茶的歇息';
  if (hour < 19) return '午后，在字里行间慢下来';
  return '晚安，愿文字陪你温柔入眠';
}
