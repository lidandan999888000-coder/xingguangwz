import { useLayoutEffect, useState } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { DesktopTopNav } from '../components/navigation/DesktopTopNav';
import { Footer } from '../components/navigation/Footer';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { MobileTopBar } from '../components/navigation/MobileTopBar';
import { FloatingPetCompanion } from '../components/pet/FloatingPetCompanion';
import { RandomSurpriseModal } from '../features/surprise/RandomSurpriseModal';

export interface MainLayoutOutletContext {
  openSurpriseModal: () => void;
}

export function MainLayout() {
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const location = useLocation();
  const navigationType = useNavigationType();

  const openSurpriseModal = () => setSurpriseOpen(true);

  // 路由切换时（非浏览器前进/后退 POP）在首帧绘制前同步回到顶部，避免闪烁旧滚动位置
  useLayoutEffect(() => {
    if (navigationType === 'POP') return;

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const customContainers = document.querySelectorAll<HTMLElement>('[data-scroll-container]');
    customContainers.forEach((el) => {
      el.scrollTop = 0;
      el.scrollLeft = 0;
    });
  }, [location.pathname, navigationType]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <DesktopTopNav onOpenSurprise={openSurpriseModal} />
      <MobileTopBar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div key={location.pathname} className="page-transition-enter">
          <Outlet context={{ openSurpriseModal } satisfies MainLayoutOutletContext} />
        </div>
      </main>

      <Footer />
      <MobileBottomNav />
      <FloatingPetCompanion />

      <RandomSurpriseModal
        isOpen={surpriseOpen}
        onClose={() => setSurpriseOpen(false)}
      />
    </div>
  );
}
