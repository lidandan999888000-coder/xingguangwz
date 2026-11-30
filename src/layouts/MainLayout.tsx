import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { DesktopTopNav } from '../components/navigation/DesktopTopNav';
import { Footer } from '../components/navigation/Footer';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { MobileTopBar } from '../components/navigation/MobileTopBar';
import { RandomSurpriseModal } from '../features/surprise/RandomSurpriseModal';

export interface MainLayoutOutletContext {
  openSurpriseModal: () => void;
}

export function MainLayout() {
  const [surpriseOpen, setSurpriseOpen] = useState(false);

  const openSurpriseModal = () => setSurpriseOpen(true);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <DesktopTopNav onOpenSurprise={openSurpriseModal} />
      <MobileTopBar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Outlet context={{ openSurpriseModal } satisfies MainLayoutOutletContext} />
      </main>

      <Footer />
      <MobileBottomNav />

      <RandomSurpriseModal
        isOpen={surpriseOpen}
        onClose={() => setSurpriseOpen(false)}
      />
    </div>
  );
}
