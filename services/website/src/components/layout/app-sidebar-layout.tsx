'use client';

import { useState, useEffect, useCallback, type ReactNode } from 'react';
import Image from 'next/image';
import { Sidebar } from './sidebar/sidebar';
import { SuspendedBanner } from './suspended-banner';

interface AppSidebarLayoutProps {
  children: ReactNode;
}

export function AppSidebarLayout({ children }: AppSidebarLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const closeMobile = useCallback(() => setIsMobileOpen(false), []);

  // Close mobile sidebar on route change (resize past breakpoint)
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const handler = () => {
      if (mql.matches) setIsMobileOpen(false);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileOpen]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream-100">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 animate-[fadeIn_150ms_ease-out]"
            onClick={closeMobile}
          />
          <div className="relative z-10 h-full w-[300px] animate-[slideInLeft_200ms_ease-out]">
            <Sidebar isCollapsed={false} onToggle={closeMobile} onNavigate={closeMobile} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 px-4 py-3 lg:hidden">
          <button
            onClick={() => setIsMobileOpen(true)}
            title="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream-50"
          >
            <span className="material-symbols-outlined text-2xl text-neutral-700">
              menu
            </span>
          </button>
          <Image
            src="/logos/full_logo_black.svg"
            alt="Junea"
            width={100}
            height={20}
            className="h-5 w-auto"
          />
        </header>

        <main className="flex min-w-0 flex-1 flex-col overflow-auto">
          <SuspendedBanner />
          {children}
        </main>
      </div>
    </div>
  );
}
