export type MoodKey = 'calm' | 'joy' | 'tired' | 'reflective' | 'healed';

export type DiaryCategory = '晨间微光' | '日常随记' | '情绪整理' | '晚安碎念' | '读书笔记';

export interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  mood: MoodKey;
  category: DiaryCategory;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingHistoryItem {
  articleId: string;
  title: string;
  columnName: string;
  visitedAt: string;
}

export interface PersonalJournalStore {
  moodByDate: Record<string, MoodKey>;
  entries: DiaryEntry[];
  favoriteArticleIds: string[];
  readingHistory: ReadingHistoryItem[];
}

export const MOOD_OPTIONS: Array<{
  key: MoodKey;
  label: string;
  companionReply: string;
  accentHex: string;
}> = [
  {
    key: 'calm',
    label: '平静',
    companionReply: '心像早茶水面一样安静，今天也很适合慢慢读两页书。',
    accentHex: '#526B58',
  },
  {
    key: 'joy',
    label: '雀跃',
    companionReply: '听到你今天心情明朗，我也跟着想把尾巴摇起来！',
    accentHex: '#C68B45',
  },
  {
    key: 'tired',
    label: '疲惫',
    companionReply: '辛苦了呀，今天不用勉强自己快跑，先歇口气吧。',
    accentHex: '#7A8C9E',
  },
  {
    key: 'reflective',
    label: '沉思',
    companionReply: '有些念头慢慢理清就好，我就在桌角陪你一起想。',
    accentHex: '#796B5E',
  },
  {
    key: 'healed',
    label: '被治愈',
    companionReply: '太好了，愿这一点点微光能暖暖地照进今天余下的时光。',
    accentHex: '#B87856',
  },
];

export const DIARY_CATEGORIES: DiaryCategory[] = [
  '晨间微光',
  '日常随记',
  '情绪整理',
  '晚安碎念',
  '读书笔记',
];

export const DIARY_COVER_PRESETS: Array<{ label: string; src: string }> = [
  { label: '书桌手账', src: '/src/assets/images/journal_desk_flatlay_1796057532399.jpg' },
  { label: '晨窗微光', src: '/src/assets/images/hero_sanctuary_morning_1796057530596.jpg' },
  { label: '新芽灯影', src: '/src/assets/images/checkin_garden_scene_1796057531795.jpg' },
  { label: '秋日林间', src: '/src/assets/images/story_autumn_walk_1795998491024.jpg' },
  { label: '雨窗茶香', src: '/src/assets/images/story_rainy_window_1795998491804.jpg' },
];

const STORAGE_KEY = 'xinguang_personal_journal_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadPersonalJournalStore(): PersonalJournalStore {
  const empty: PersonalJournalStore = {
    moodByDate: {},
    entries: [],
    favoriteArticleIds: [],
    readingHistory: [],
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<PersonalJournalStore>;
    return {
      moodByDate: parsed.moodByDate ?? {},
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      favoriteArticleIds: Array.isArray(parsed.favoriteArticleIds) ? parsed.favoriteArticleIds : [],
      readingHistory: Array.isArray(parsed.readingHistory) ? parsed.readingHistory : [],
    };
  } catch {
    return empty;
  }
}

export function savePersonalJournalStore(store: PersonalJournalStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 忽略浏览器本地存储配额受限
  }
}
