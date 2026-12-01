import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  DiaryCategory,
  DiaryEntry,
  getTodayKey,
  loadPersonalJournalStore,
  MoodKey,
  PersonalJournalStore,
  savePersonalJournalStore,
} from '../services/localJournalService';

interface CreateDiaryInput {
  title: string;
  content: string;
  mood: MoodKey;
  category: DiaryCategory;
  coverImage?: string;
}

interface PersonalJournalContextValue {
  store: PersonalJournalStore;
  todayMood: MoodKey | null;
  setTodayMood: (mood: MoodKey) => void;
  createDiaryEntry: (input: CreateDiaryInput) => DiaryEntry;
  updateDiaryEntry: (id: string, input: Partial<CreateDiaryInput>) => void;
  deleteDiaryEntry: (id: string) => void;
  toggleFavoriteArticle: (articleId: string) => boolean;
  isArticleFavorite: (articleId: string) => boolean;
  recordArticleVisit: (articleId: string, title: string, columnName: string) => void;
}

const PersonalJournalContext = createContext<PersonalJournalContextValue | undefined>(undefined);

export function PersonalJournalProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<PersonalJournalStore>(loadPersonalJournalStore);

  const commit = useCallback((updater: (prev: PersonalJournalStore) => PersonalJournalStore) => {
    setStore((prev) => {
      const next = updater(prev);
      savePersonalJournalStore(next);
      return next;
    });
  }, []);

  const todayMood = store.moodByDate[getTodayKey()] ?? null;

  const setTodayMood = useCallback(
    (mood: MoodKey) => {
      const key = getTodayKey();
      commit((prev) => ({
        ...prev,
        moodByDate: { ...prev.moodByDate, [key]: mood },
      }));
    },
    [commit]
  );

  const createDiaryEntry = useCallback(
    (input: CreateDiaryInput): DiaryEntry => {
      const nowIso = new Date().toISOString();
      const entry: DiaryEntry = {
        id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: input.title.trim() || '今日微光片刻',
        content: input.content.trim(),
        mood: input.mood,
        category: input.category,
        coverImage: input.coverImage,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      commit((prev) => ({
        ...prev,
        entries: [entry, ...prev.entries],
      }));
      return entry;
    },
    [commit]
  );

  const updateDiaryEntry = useCallback(
    (id: string, input: Partial<CreateDiaryInput>) => {
      const nowIso = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        entries: prev.entries.map((item) =>
          item.id === id
            ? {
                ...item,
                ...input,
                title: input.title !== undefined ? input.title.trim() || item.title : item.title,
                content: input.content !== undefined ? input.content.trim() : item.content,
                updatedAt: nowIso,
              }
            : item
        ),
      }));
    },
    [commit]
  );

  const deleteDiaryEntry = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        entries: prev.entries.filter((item) => item.id !== id),
      }));
    },
    [commit]
  );

  const toggleFavoriteArticle = useCallback(
    (articleId: string): boolean => {
      let nowFavorited = false;
      commit((prev) => {
        const exists = prev.favoriteArticleIds.includes(articleId);
        nowFavorited = !exists;
        return {
          ...prev,
          favoriteArticleIds: exists
            ? prev.favoriteArticleIds.filter((id) => id !== articleId)
            : [articleId, ...prev.favoriteArticleIds],
        };
      });
      return nowFavorited;
    },
    [commit]
  );

  const isArticleFavorite = useCallback(
    (articleId: string) => store.favoriteArticleIds.includes(articleId),
    [store.favoriteArticleIds]
  );

  const recordArticleVisit = useCallback(
    (articleId: string, title: string, columnName: string) => {
      const nowIso = new Date().toISOString();
      commit((prev) => {
        const filtered = prev.readingHistory.filter((item) => item.articleId !== articleId);
        return {
          ...prev,
          readingHistory: [
            { articleId, title, columnName, visitedAt: nowIso },
            ...filtered,
          ].slice(0, 30),
        };
      });
    },
    [commit]
  );

  return (
    <PersonalJournalContext.Provider
      value={{
        store,
        todayMood,
        setTodayMood,
        createDiaryEntry,
        updateDiaryEntry,
        deleteDiaryEntry,
        toggleFavoriteArticle,
        isArticleFavorite,
        recordArticleVisit,
      }}
    >
      {children}
    </PersonalJournalContext.Provider>
  );
}

export function usePersonalJournal(): PersonalJournalContextValue {
  const ctx = useContext(PersonalJournalContext);
  if (!ctx) {
    throw new Error('usePersonalJournal 必须在 PersonalJournalProvider 内部使用');
  }
  return ctx;
}
