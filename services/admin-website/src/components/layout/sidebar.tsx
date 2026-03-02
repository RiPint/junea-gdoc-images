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
      className={`relative flex flex-col border-r border-slate-200/80 bg-white transition-[width] duration-300 ease-in-out dark:border-slate-800/80 dark:bg-slate-950 ${
        isCollapsed ? 'w-[68px]' : 'w-[256px]'
      }`}
      style={{ height: '100vh' }}
    >
      {/* Toggle */}
      <button
        onClick={onToggle}
        title={isCollapsed ? 'Ouvrir' : 'Fermer'}
        className="absolute -right-3 top-[72px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
      >
        <span className="material-symbols-outlined text-[14px] text-slate-500 dark:text-slate-400">
          {isCollapsed ? 'chevron_right' : 'chevron_left'}
        </span>
      </button>

      {/* Logo */}
      <div className={`flex h-16 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800/60 ${isCollapsed ? 'justify-center px-0' : ''}`}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 shadow-sm dark:bg-white">
          <span className="text-sm font-extrabold tracking-tight text-white dark:text-slate-900">J</span>
        </div>
        {!isCollapsed && (
          <div className="flex flex-col">
            <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
              Junea
            </span>
            <span className="text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
              ADMIN
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-0.5 px-3 pt-5">
        <p className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-600 ${isCollapsed ? 'hidden' : ''}`}>
          Navigation
        </p>
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-all duration-150 ${
                active
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <span
                className={`material-symbols-outlined shrink-0 text-[20px] transition-colors duration-150 ${
                  active
                    ? 'text-white dark:text-slate-900'
                    : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300'
                }`}
              >
                {item.icon}
              </span>
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      {session?.user && (
        <div className={`border-t border-slate-100 p-4 dark:border-slate-800/60 ${isCollapsed ? 'px-2' : ''}`}>
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 ring-2 ring-slate-200/60 dark:bg-slate-800 dark:ring-slate-700/60">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {session.user.name?.charAt(0).toUpperCase() ?? '?'}
              </span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                  {session.user.name}
                </p>
                <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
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
