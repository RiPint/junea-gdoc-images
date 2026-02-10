'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar } from './sidebar';

interface AppSidebarLayoutProps {
  children: ReactNode;
}

export function AppSidebarLayout({ children }: AppSidebarLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      <main className="flex flex-1 flex-col overflow-auto bg-slate-50 dark:bg-slate-950">
        {children}
      </main>
    </div>
  );
}
