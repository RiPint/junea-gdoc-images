'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar } from './sidebar/sidebar';
import { SuspendedBanner } from './suspended-banner';

interface AppSidebarLayoutProps {
  children: ReactNode;
}

export function AppSidebarLayout({ children }: AppSidebarLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream-100">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      <main className="flex min-w-0 flex-1 flex-col overflow-auto">
        <SuspendedBanner />
        {children}
      </main>
    </div>
  );
}

