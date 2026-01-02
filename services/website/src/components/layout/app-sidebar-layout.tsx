'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar } from './sidebar/sidebar';

interface AppSidebarLayoutProps {
  children: ReactNode;
}

export function AppSidebarLayout({ children }: AppSidebarLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream-100">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      <main className="flex flex-1 flex-col overflow-auto">
        {children}
      </main>
    </div>
  );
}

