'use client';

import Image from 'next/image';

import { usePathname } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { ViewTransitionLink as Link } from '@/components/view-transition-link/view-transition-link';
import { useGuestStats } from '@/hooks/use-guests';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

export function Sidebar({ isCollapsed, onToggle, onNavigate }: SidebarProps) {
  const t = useTranslations('navigation');
  const pathname = usePathname();
  const { data: stats } = useGuestStats();
  const guestCount = stats ? stats.confirmedAdults + stats.confirmedChildren : null;
  const isMobile = !!onNavigate;

  const navItems = [
    { href: '/', label: t('home'), icon: 'home' },
    { href: '/guests', label: t('guests'), icon: 'group', badge: guestCount },
    { href: '/budget', label: t('budget'), icon: 'payments' },
    { href: '/vendors', label: t('vendors'), icon: 'handshake' },
    { href: '/rsvp', label: t('rsvp'), icon: 'send' },
    { href: '/wedding-site', label: t('wedding_site'), icon: 'language' },
    { href: '/seating-plan', label: t('seating_plan'), icon: 'restaurant', disabled: true },
    { href: '/cagnotte', label: t('registry'), icon: 'card_giftcard' },
  ];

  const isActive = (href: string) => {
    if (href === '/' && pathname !== '/') return false;
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`relative flex flex-col bg-cream-50 ${
        isMobile
          ? 'h-full w-[300px] shadow-xlarge'
          : `transition-[width] duration-300 ease-in-out shadow-medium ${isCollapsed ? 'w-[88px]' : 'w-[300px]'}`
      }`}
      style={isMobile ? undefined : {
        height: 'calc(100vh - 48px)',
        margin: '24px 0 24px 16px',
        borderRadius: '16px',
      }}
    >
      {/* Toggle / Close Button */}
      {isMobile ? (
        <button
          onClick={onNavigate}
          title="Close menu"
          className="absolute right-3 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full hover:bg-cream-100"
        >
          <span className="material-symbols-outlined text-xl text-neutral-700">
            close
          </span>
        </button>
      ) : (
        <button
          onClick={onToggle}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-[120px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 bg-cream-50 shadow-sm hover:bg-cream-100 focus:outline-none"
        >
          <span className="material-symbols-outlined text-sm text-neutral-700">
            {isCollapsed ? 'chevron_right' : 'chevron_left'}
          </span>
        </button>
      )}

      {/* Logo */}
      <div className={`flex flex-col items-start justify-center pt-4 px-6 pb-0 gap-1 h-[64px] transition-all duration-300 ${!isMobile && isCollapsed ? 'items-center px-0' : ''}`}>
        <Link href="/" onClick={onNavigate} className="flex items-center overflow-hidden w-full">
           <Image
             src="/logos/full_logo_black.svg"
             alt="Junea"
             width={140}
             height={28}
             className={`shrink-0 transition-all duration-300 ${!isMobile && isCollapsed ? 'h-[24px] w-auto pl-[6px]' : 'h-[28px] w-auto'}`}
           />
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 flex flex-col px-4 pt-2 gap-6 overflow-hidden">
        <nav className="flex flex-col gap-3 w-full">
          {navItems.map((item) => {
            const active = !item.disabled && isActive(item.href);
            const collapsed = !isMobile && isCollapsed;

            if (item.disabled) {
              return (
                <div
                  key={item.href}
                  className={`group relative flex items-center h-[40px] rounded-[100px] cursor-not-allowed opacity-50 ${collapsed ? 'pl-4 pr-0' : 'px-3'}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="material-symbols-outlined shrink-0 text-[24px] text-neutral-500">
                    {item.icon}
                  </span>
                  <div
                    className={`grid transition-[grid-template-columns] duration-300 ease-in-out ${
                      collapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
                    }`}
                  >
                    <div className="flex items-center overflow-hidden pl-3">
                      <span className="whitespace-nowrap font-bold text-[16px] leading-[140%] tracking-[-0.02em] text-neutral-500">
                        {item.label}
                      </span>
                    </div>
                  </div>
                  {!collapsed && (
                    <span className="absolute -top-2 -right-1 rounded-full bg-neutral-700 px-2 py-0.5 text-[10px] font-bold leading-tight text-white">
                      {t('coming_soon')}
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`group flex items-center h-[40px] rounded-[100px] transition-all duration-300 ease-in-out ${
                  active
                    ? 'bg-[linear-gradient(89.26deg,#FFDC8E_5.71%,#FFFCF5_114.82%)]'
                    : 'hover:bg-cream-100'
                } ${collapsed ? 'pl-4 pr-0' : 'px-3'}`}
                title={collapsed ? item.label : undefined}
              >
                <span
                  className={`material-symbols-outlined shrink-0 text-[24px] transition-colors duration-200 ${
                    active ? 'text-neutral-700' : 'text-neutral-500 group-hover:text-neutral-700'
                  }`}
                >
                  {item.icon}
                </span>

                <div
                  className={`grid transition-[grid-template-columns] duration-300 ease-in-out ${
                    collapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
                  }`}
                >
                  <div className="flex items-center justify-between overflow-hidden pl-3">
                    <span
                      className={`whitespace-nowrap font-bold text-[16px] leading-[140%] tracking-[-0.02em] ${
                        active ? 'text-neutral-700' : 'text-neutral-500 group-hover:text-neutral-700'
                      }`}
                    >
                      {item.label}
                    </span>

                    {item.badge !== undefined && item.badge !== null && item.badge > 0 && (
                      <span className="flex items-center justify-center px-2 h-[21px] min-w-[24px] rounded-[50px] border border-neutral-700 text-[14px] leading-[150%] font-normal text-neutral-700 ml-2">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
