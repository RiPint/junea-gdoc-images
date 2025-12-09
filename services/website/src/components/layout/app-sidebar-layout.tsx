'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar } from './sidebar/sidebar';

interface AppSidebarLayoutProps {
  children: ReactNode;
}

export function AppSidebarLayout({ children }: AppSidebarLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

