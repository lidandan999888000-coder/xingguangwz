import {
  BookHeart,
  Bookmark,
  Check,
  Clock3,
  Edit3,
  Feather,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/StateFeedback';
import { UiButton, UiCard, UiLinkButton } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { usePersonalJournal } from '../hooks/usePersonalJournal';
import { articleService } from '../services/api';
import {
  DIARY_CATEGORIES,
  DIARY_COVER_PRESETS,
  DiaryCategory,
  DiaryEntry,
  MOOD_OPTIONS,
  MoodKey,
} from '../services/localJournalService';
import { formatReadMinutes } from '../utils/format';

type DiaryTab = 'entries' | 'collection';

const JOURNAL_DESK_HERO = '/src/assets/images/journal_desk_flatlay_1796057532399.jpg';

function formatDayMonth(iso: string): { day: string; monthYear: string; time: string } {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return { day: '--', monthYear: '记录', time: '' };
  }
  return {
    day: String(dt.getDate()).padStart(2, '0'),
    monthYear: `${dt.getFullYear()}年${dt.getMonth() + 1}月`,
    time: `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`,
  };
}

export function DiaryPage() {
  const {
    store,
    todayMood,
    setTodayMood,
    createDiaryEntry,
    updateDiaryEntry,
    deleteDiaryEntry,
    toggleFavoriteArticle,
  } = usePersonalJournal();

  const [activeTab, setActiveTab] = useState<DiaryTab>('entries');
  const [filterCategory, setFilterCategory] = useState<DiaryCategory | 'all'>('all');
  const [filterMood, setFilterMood] = useState<MoodKey | 'all'>('all');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // 编辑表单状态
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodKey>(todayMood ?? 'calm');
  const [category, setCategory] = useState<DiaryCategory>('晨间微光');
  const [coverImage, setCoverImage] = useState<string>(DIARY_COVER_PRESETS[0].src);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const allArticlesQuery = useAsyncData(() => articleService.getArticlesByColumn('all'), []);

  const favoriteArticles = useMemo(() => {
    const map = new Map((allArticlesQuery.data ?? []).map((a) => [a.id, a]));
    return store.favoriteArticleIds
      .map((id) => map.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [allArticlesQuery.data, store.favoriteArticleIds]);

  const filteredEntries = useMemo(() => {
    return store.entries.filter((entry) => {
      const catOk = filterCategory === 'all' || entry.category === filterCategory;
      const moodOk = filterMood === 'all' || entry.mood === filterMood;
      return catOk && moodOk;
    });
  }, [store.entries, filterCategory, filterMood]);

  const todayMoodMeta = MOOD_OPTIONS.find((m) => m.key === todayMood);

  const openNewComposer = () => {
    setEditingEntryId(null);
    setTitle('');
    setContent('');
    setMood(todayMood ?? 'calm');
    setCategory('晨间微光');
    setCoverImage(DIARY_COVER_PRESETS[0].src);
    setFormNotice(null);
    setComposerOpen(true);
    setActiveTab('entries');
  };

  const openEditComposer = (entry: DiaryEntry) => {
    setEditingEntryId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setCategory(entry.category);
    setCoverImage(entry.coverImage ?? '');
    setFormNotice(null);
    setComposerOpen(true);
    setActiveTab('entries');
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setFormNotice('先写下一两句真实感受再保存吧。');
      return;
    }

    if (editingEntryId) {
      updateDiaryEntry(editingEntryId, {
        title,
        content,
        mood,
        category,
        coverImage: coverImage || undefined,
      });
    } else {
      createDiaryEntry({
        title,
        content,
        mood,
        category,
        coverImage: coverImage || undefined,
      });
    }

    setComposerOpen(false);
    setEditingEntryId(null);
    setTitle('');
    setContent('');
    setFormNotice(null);
  };

  return (
    <div className="py-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* 一、书桌手账式头部横幅（画报感不对称双栏） */}
      <section className="relative overflow-hidden rounded-[30px] border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] card-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                心光个人手账 · 日记与收藏
              </p>
              <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-[1.3]">
                留住今天的一点微光与安静感受
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-[1.82] max-w-xl">
                写给自己的短句、读到心坎里的文章收藏，以及此刻的情绪温度，都会安静地留存在这本随身日记里。
              </p>
            </div>

            {/* 今日即时心境切换条 */}
            <div className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>今日此刻心境：</span>
                {todayMoodMeta && (
                  <span className="font-medium text-[var(--text-primary)]">
                    「{todayMoodMeta.label}」 · {todayMoodMeta.companionReply}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {MOOD_OPTIONS.map((item) => {
                  const selected = todayMood === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTodayMood(item.key)}
                      className={`btn-tactile inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer border min-h-[36px] ${
                        selected
                          ? 'text-white border-transparent shadow-xs'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      style={selected ? { backgroundColor: item.accentHex } : undefined}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: selected ? '#FFFFFF' : item.accentHex,
                        }}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-5 text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                <span>
                  日记 <strong className="text-[var(--text-primary)]">{store.entries.length}</strong> 篇
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span>
                  收藏 <strong className="text-[var(--text-primary)]">{store.favoriteArticleIds.length}</strong> 篇
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span>
                  阅读足迹 <strong className="text-[var(--text-primary)]">{store.readingHistory.length}</strong> 篇
                </span>
              </div>

              <UiButton onClick={openNewComposer} size="md">
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>写一篇日记</span>
              </UiButton>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[320px] bg-[var(--bg-surface)]">
            <img
              src={JOURNAL_DESK_HERO}
              alt="摊开的棉麻笔记本、钢笔与银杏叶手账桌面"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[var(--bg-surface-elevated)]/25 lg:to-transparent"
            />
          </div>
        </div>
      </section>

      {/* 二、日记编辑面板（新建 / 编辑共享） */}
      {composerOpen && (
        <UiCard
          tone="elevated"
          padding="lg"
          radius="lg"
          aria-label={editingEntryId ? '编辑日记' : '撰写新日记'}
          className="space-y-6 border-[var(--accent-sage)]/45"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-2">
              <Feather className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                {editingEntryId ? '整理这一篇日记' : '记下此刻的小光'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="收起编辑器"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSaveEntry} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-7 space-y-1.5">
                <label
                  htmlFor="diary-title-input"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  日记标题（留空将自动记为「今日微光片刻」）
                </label>
                <input
                  id="diary-title-input"
                  type="text"
                  maxLength={48}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：下午茶凉掉前的一刻发呆"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-sage)] min-h-[44px]"
                />
              </div>

              <div className="md:col-span-5 space-y-1.5">
                <span className="block text-xs font-medium text-[var(--text-secondary)]">
                  记录栏目
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {DIARY_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-xl px-3 py-2 text-xs font-medium cursor-pointer border min-h-[38px] ${
                        category === cat
                          ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[var(--text-secondary)]">
                写下这一刻的心情
              </span>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((item) => {
                  const active = mood === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setMood(item.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer border min-h-[36px] ${
                        active
                          ? 'text-white border-transparent'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                      style={active ? { backgroundColor: item.accentHex } : undefined}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="diary-content-input"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                正文内容
              </label>
              <textarea
                id="diary-content-input"
                rows={6}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (formNotice) setFormNotice(null);
                }}
                placeholder="写一件今天看见的小事、一句喜欢的话，或只是对自己的温柔叮嘱..."
                className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3.5 text-sm sm:text-[15px] text-[var(--text-primary)] leading-[1.85] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-sage)]"
              />
            </div>

            {/* 可选心情画片封面 */}
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <ImageIcon className="w-3.5 h-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
                <span>搭配一张手账小画片（可选）</span>
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCoverImage('')}
                  className={`rounded-xl px-3 py-2 text-xs font-medium border cursor-pointer min-h-[40px] ${
                    coverImage === ''
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  纯文字手账
                </button>
                {DIARY_COVER_PRESETS.map((preset) => {
                  const chosen = coverImage === preset.src;
                  return (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => setCoverImage(preset.src)}
                      className={`inline-flex items-center gap-2 rounded-xl p-1.5 pr-3 text-xs font-medium border cursor-pointer ${
                        chosen
                          ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <img
                        src={preset.src}
                        alt={preset.label}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formNotice && (
              <p className="text-xs text-[var(--status-error)]">{formNotice}</p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <UiButton
                type="button"
                variant="ghost"
                onClick={() => setComposerOpen(false)}
              >
                取消
              </UiButton>
              <UiButton type="submit" size="md">
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>{editingEntryId ? '保存修改' : '收入日记本'}</span>
              </UiButton>
            </div>
          </form>
        </UiCard>
      )}

      {/* 三、空间分页切换：我的微光日记 / 收藏与阅读足迹 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div
          role="tablist"
          aria-label="日记空间切换"
          className="inline-flex rounded-2xl bg-[var(--bg-surface)] p-1 border border-[var(--border-hairline)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'entries'}
            onClick={() => setActiveTab('entries')}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer min-h-[40px] transition-colors ${
              activeTab === 'entries'
                ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            我的微光日记（{store.entries.length}）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'collection'}
            onClick={() => setActiveTab('collection')}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer min-h-[40px] transition-colors ${
              activeTab === 'collection'
                ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            收藏与阅读足迹（{store.favoriteArticleIds.length + store.readingHistory.length}）
          </button>
        </div>

        {activeTab === 'entries' && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="按日记栏目筛选"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as DiaryCategory | 'all')}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] min-h-[38px]"
            >
              <option value="all">全部栏目</option>
              {DIARY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label="按心情筛选"
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value as MoodKey | 'all')}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] min-h-[38px]"
            >
              <option value="all">全部心情</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 四、日记列表（杂志日期呼出式布局） */}
      {activeTab === 'entries' && (
        <section aria-label="我的微光日记列表">
          {filteredEntries.length === 0 ? (
            <EmptyState
              title={
                store.entries.length === 0
                  ? '这本微光日记还在等你写下第一页'
                  : '当前筛选下暂时没有日记'
              }
              description={
                store.entries.length === 0
                  ? '不必写得很长，今天看到的一缕阳光、喜欢的一句话，都值得轻轻记下来。'
                  : '可以切换筛选条件，或者现在写一篇新的日常随记。'
              }
              action={
                <UiButton onClick={openNewComposer}>
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>写下第一篇日记</span>
                </UiButton>
              }
            />
          ) : (
            <div className="space-y-6">
              {filteredEntries.map((entry) => {
                const dt = formatDayMonth(entry.createdAt);
                const moodMeta =
                  MOOD_OPTIONS.find((m) => m.key === entry.mood) ?? MOOD_OPTIONS[0];
                const isConfirmingDelete = confirmDeleteId === entry.id;

                return (
                  <article
                    key={entry.id}
                    className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-5 sm:p-7 card-editorial"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      {/* 左侧杂志日期柱 */}
                      <div className="md:col-span-2 flex md:flex-col items-baseline md:items-start justify-between gap-2 md:border-r md:border-[var(--border-hairline)] md:pr-4">
                        <div className="tabular-nums">
                          <span className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-none">
                            {dt.day}
                          </span>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            {dt.monthYear} {dt.time}
                          </p>
                        </div>

                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                          style={{
                            backgroundColor: `${moodMeta.accentHex}1A`,
                            color: moodMeta.accentHex,
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: moodMeta.accentHex }}
                          />
                          <span>{moodMeta.label}</span>
                        </span>
                      </div>

                      {/* 中间正文与栏目 */}
                      <div
                        className={`${
                          entry.coverImage ? 'md:col-span-7' : 'md:col-span-10'
                        } space-y-3`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)]">
                            {entry.category}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditComposer(entry)}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer min-h-[32px]"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>编辑</span>
                            </button>

                            {isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteDiaryEntry(entry.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="rounded-lg bg-[var(--status-error)] text-white px-2.5 py-1 text-xs font-medium cursor-pointer min-h-[32px]"
                                >
                                  确认删除
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer min-h-[32px]"
                                >
                                  取消
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(entry.id)}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--status-error)] hover:bg-[var(--bg-surface)] cursor-pointer min-h-[32px]"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>删除</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)] leading-snug">
                          {entry.title}
                        </h2>

                        <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-[1.88] whitespace-pre-line">
                          {entry.content}
                        </p>
                      </div>

                      {/* 右侧小画片 */}
                      {entry.coverImage && (
                        <div className="md:col-span-3">
                          <div className="rounded-2xl overflow-hidden border border-[var(--border-hairline)] aspect-[4/3]">
                            <img
                              src={entry.coverImage}
                              alt={entry.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 五、文章收藏与阅读足迹 */}
      {activeTab === 'collection' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section aria-label="收藏的文章" className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                珍藏的好文章
              </h2>
            </div>

            {favoriteArticles.length === 0 ? (
              <UiCard tone="soft" padding="md" radius="md" className="space-y-3">
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  你还没有收藏文章。在任意文章详情页点击「收藏本文」，喜欢的篇目就会保存在这里。
                </p>
                <UiLinkButton to="/columns" variant="secondary" size="sm">
                  <BookHeart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>去十二栏目看看</span>
                </UiLinkButton>
              </UiCard>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-5">
                {favoriteArticles.map((article) => (
                  <div
                    key={article.id}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <Link
                      to={`/articles/${article.id}`}
                      className="min-w-0 group flex-1"
                    >
                      <p className="text-xs text-[var(--accent-sage-ink)] dark:text-[var(--accent-sage)] font-medium">
                        {article.columnName} · {formatReadMinutes(article.readMinutes)}
                      </p>
                      <h3 className="mt-1 font-editorial text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] truncate">
                        {article.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                        {article.subtitle}
                      </p>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleFavoriteArticle(article.id)}
                      className="shrink-0 rounded-xl border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer min-h-[36px]"
                    >
                      取消收藏
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section aria-label="最近阅读足迹" className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <Clock3 className="w-4 h-4 text-[var(--accent-warm)]" aria-hidden="true" />
              <h2 className="font-editorial text-xl font-semibold text-[var(--text-primary)]">
                最近阅读足迹
              </h2>
            </div>

            {store.readingHistory.length === 0 ? (
              <UiCard tone="soft" padding="md" radius="md">
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  打开任意一篇文章阅读后，这里会自动记录你最近翻阅过的篇目，方便随时续读。
                </p>
              </UiCard>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-5">
                {store.readingHistory.slice(0, 10).map((item) => {
                  const dt = formatDayMonth(item.visitedAt);
                  return (
                    <Link
                      key={item.articleId}
                      to={`/articles/${item.articleId}`}
                      className="py-3.5 flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {item.columnName}
                        </p>
                        <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] dark:group-hover:text-[var(--accent-sage)] truncate mt-0.5">
                          {item.title}
                        </p>
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)] tabular-nums whitespace-nowrap shrink-0">
                        {dt.monthYear.replace(/^\d+年/, '')}{dt.day}日
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 六、本地存储边界说明 */}
      <UiCard tone="soft" padding="sm" radius="md" className="flex items-start gap-2.5 text-xs text-[var(--text-muted)] leading-relaxed">
        <Sparkles className="w-4 h-4 text-[var(--accent-sage)] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          你的心情打卡、微光日记、文章收藏与阅读足迹目前安全保存在当前设备浏览器本地存储（localStorage）中，不与编辑部示例文章库混杂；后续接入账号与 Cloudflare D1 后可无缝同步云端。
        </span>
      </UiCard>
    </div>
  );
}
