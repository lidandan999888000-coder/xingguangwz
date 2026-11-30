export type ThemeMode = 'light' | 'dark';

export type ReadingFontSize = 'standard' | 'comfortable';

export type ArticleSectionTag =
  | 'morning'
  | 'featured'
  | 'relax'
  | 'bedtime';

export type ColumnSlug =
  | 'morning-glow'
  | 'human-warmth'
  | 'daily-philosophy'
  | 'emotional-healing'
  | 'books-and-films'
  | 'bedtime-stories'
  | 'light-moment'
  | 'tiny-joys'
  | 'city-walk'
  | 'seasons-solar'
  | 'slow-journey'
  | 'life-aesthetics';

export interface ColumnTheme {
  accentHex: string;
  softBgHex: string;
  darkAccentHex: string;
  darkSoftBgHex: string;
}

export interface ColumnCategory {
  id: string;
  slug: ColumnSlug;
  name: string;
  englishLabel: string;
  subtitle: string;
  description: string;
  articleCount: number;
  coverImage?: string;
  coverAlt?: string;
  theme: ColumnTheme;
  isMock: true;
}

export interface ArticleBodySection {
  heading?: string;
  paragraphs: string[];
}

export interface ArticleItem {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string[];
  sections?: ArticleBodySection[];
  pullQuote?: string;
  inlineImage?: string;
  inlineImageCaption?: string;
  closingNote?: string;
  columnId: string;
  columnSlug: ColumnSlug;
  columnName: string;
  author: string;
  publishedAt: string;
  readMinutes: number;
  coverImage?: string;
  coverAlt: string;
  sectionTag: ArticleSectionTag;
  issueNumber: string;
  isMock: true;
}

export interface DailyQuote {
  id: string;
  dateLabel: string;
  quote: string;
  source: string;
  editorNote: string;
  isMock: true;
}

export interface TopicCollection {
  id: string;
  title: string;
  subtitle: string;
  curatorNote?: string;
  articleCount: number;
  columnSlugs: ColumnSlug[];
  coverImage?: string;
  coverAlt?: string;
  isMock: true;
}

export interface ApiResponse<T> {
  data: T;
  isMock: true;
  sourceLabel: string;
  timestamp: string;
}

export type AsyncStatus = 'loading' | 'success' | 'empty' | 'error';

export interface AsyncState<T> {
  status: AsyncStatus;
  data: T | null;
  errorMessage: string | null;
  isMock: boolean;
}

export * from './pet';
