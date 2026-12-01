import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PetProvider } from './hooks/usePetCompanion';
import { PersonalJournalProvider } from './hooks/usePersonalJournal';
import { ThemeProvider } from './hooks/useTheme';
import { AdminLayout } from './layouts/AdminLayout';
import { MainLayout } from './layouts/MainLayout';
import { AboutPage } from './pages/AboutPage';
import { AdminPlaceholderPage } from './pages/AdminPlaceholderPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { CheckinPage } from './pages/CheckinPage';
import { ColumnDetailPage } from './pages/ColumnDetailPage';
import { ColumnsPage } from './pages/ColumnsPage';
import { DiaryPage } from './pages/DiaryPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PetPage } from './pages/PetPage';
import { SearchPage } from './pages/SearchPage';
import { TopicsPage } from './pages/TopicsPage';

export default function App() {
  return (
    <ThemeProvider>
      <PersonalJournalProvider>
        <PetProvider>
          <BrowserRouter>
            <Routes>
              {/* 用户端阅读网站路由 */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/columns" element={<ColumnsPage />} />
                <Route path="/columns/:slug" element={<ColumnDetailPage />} />
                <Route path="/articles/:id" element={<ArticleDetailPage />} />
                <Route path="/diary" element={<DiaryPage />} />
                <Route path="/pet" element={<PetPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/topics" element={<TopicsPage />} />
                <Route path="/checkin" element={<CheckinPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* 管理后台独立边界路由（V1.0 仅作架构隔离占位） */}
              <Route element={<AdminLayout />} path="/admin">
                <Route index element={<AdminPlaceholderPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </PetProvider>
      </PersonalJournalProvider>
    </ThemeProvider>
  );
}
