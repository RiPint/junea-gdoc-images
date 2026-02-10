'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { href: '/dashboard' as const, label: 'Tableau de bord', icon: 'dashboard' },
  { href: '/weddings' as const, label: 'Mariages', icon: 'favorite' },
  { href: '/users' as const, label: 'Utilisateurs', icon: 'group' },
  { href: '/payments' as const, label: 'Paiements', icon: 'payments' },
];

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  function isActive(href: string) {
    if (href === '/dashboard' && pathname === '/dashboard') return true;
    if (href !== '/dashboard' && pathname.startsWith(href)) return true;
    return false;
  }

  return (
    <aside
      className={`relative flex flex-col border-r border-slate-200 bg-white transition-[width] duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 ${
        isCollapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
      style={{ height: '100vh' }}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        title={isCollapsed ? 'Ouvrir' : 'Fermer'}
        className="absolute -right-3 top-[72px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 bg-white shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
      >
        <span className="material-symbols-outlined text-sm text-slate-600 dark:text-slate-400">
          {isCollapsed ? 'chevron_right' : 'chevron_left'}
        </span>
      </button>

      {/* Logo */}
      <div className={`flex h-[64px] items-center gap-2 border-b border-slate-200 px-5 dark:border-slate-800 ${isCollapsed ? 'justify-center px-0' : ''}`}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-100">
          <span className="text-sm font-bold text-white dark:text-slate-900">J</span>
        </div>
        {!isCollapsed && (
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Junea Admin
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 px-3 pt-4">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                active
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <span
                className={`material-symbols-outlined shrink-0 text-[20px] ${
                  active
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-400 group-hover:text-slate-900 dark:text-slate-500 dark:group-hover:text-slate-100'
                }`}
              >
                {item.icon}
              </span>
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User info at bottom */}
      {session?.user && (
        <div className={`border-t border-slate-200 p-4 dark:border-slate-800 ${isCollapsed ? 'px-2' : ''}`}>
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {session.user.name?.charAt(0).toUpperCase() ?? '?'}
              </span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {session.user.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {session.user.email}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
