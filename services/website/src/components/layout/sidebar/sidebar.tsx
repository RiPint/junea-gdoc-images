import { usePathname } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { useSession, signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { ViewTransitionLink as Link } from '@/components/view-transition-link/view-transition-link';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const t = useTranslations('navigation');
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { href: '/', label: t('home'), icon: 'home' },
    { href: '/guests', label: t('guests'), icon: 'group', badge: 2 },
    { href: '/budget', label: t('budget'), icon: 'payments' },
    { href: '/vendors', label: t('vendors'), icon: 'handshake' },
    { href: '/rsvp', label: t('rsvp'), icon: 'send' },
    { href: '/seating-plan', label: t('seating_plan'), icon: 'restaurant' },
    { href: '/registry', label: t('registry'), icon: 'card_giftcard' },
  ];

  const footerItems = [
    { href: '/support', label: t('support'), icon: 'help' },
    { href: '/settings', label: t('settings'), icon: 'settings' },
  ];
// 
// store result from va landing ai , but not only tables like "extracted_tables", for IND application
  const isActive = (href: string) => {
    if (href === '/' && pathname !== '/') return false;
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`relative flex flex-col transition-[width] duration-300 ease-in-out bg-cream-50 ${
        isCollapsed ? 'w-[88px]' : 'w-[300px]'
      }`}
      style={{
        height: 'calc(100vh - 36px)',
        margin: '18px 0 18px 16px',
        borderRadius: '16px',
      }}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-[120px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 bg-cream-50 shadow-sm hover:bg-cream-100 focus:outline-none"
      >
        <span className="material-symbols-outlined text-sm text-neutral-700">
          {isCollapsed ? 'chevron_right' : 'chevron_left'}
        </span>
      </button>

      {/* Logo */}
      <div className={`flex flex-col items-start justify-center pt-4 px-6 pb-0 gap-1 h-[64px] transition-all duration-300 ${isCollapsed ? 'items-center px-0' : ''}`}>
        <Link href="/" className="flex items-center gap-2 overflow-hidden w-full">
           <div className={`flex items-center justify-center shrink-0 transition-all duration-300 ${isCollapsed ? 'w-[40px] pl-[6px]' : 'w-[24px]'}`}>
             <svg width="22" height="30" viewBox="0 0 22 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
               <g clipPath="url(#clip0_99_604)">
                 <path d="M20.7888 15.0831L20.4865 23.0765C20.4865 23.0765 20.1922 28.1504 17.0912 29.0986C17.069 29.105 17.0467 29.1082 17.0228 29.1082H10.0238C10.0095 29.1082 9.99678 29.1082 9.98405 29.1114C9.8154 29.1416 8.57438 29.2959 7.23472 27.7224C5.89506 26.1488 5.58003 23.7082 5.56094 23.5522C5.56094 23.5475 5.56094 23.5427 5.56094 23.5379C5.50526 23.277 5.42729 20.7027 5.58163 19.4267C5.58799 19.3757 5.61026 19.3296 5.64845 19.2946C5.70732 19.2405 5.82187 19.1737 6.04303 19.1291C6.37078 19.0639 6.52512 19.293 6.57762 19.398C6.59194 19.4283 6.59989 19.4601 6.59989 19.4951V20.1935C6.59989 20.1935 6.44875 23.3518 6.89742 24.4798C6.89742 24.4798 7.78204 26.8982 8.93078 27.5728C10.0795 28.2474 11.1837 28.0629 11.2871 28.0469C11.2935 28.0469 11.2967 28.0454 11.303 28.0438C11.4239 28.0167 12.8097 27.6715 13.47 25.9929C14.1383 24.3 14.1351 22.9636 14.1351 22.8697C14.1351 22.8665 14.1351 22.8633 14.1351 22.8585L14.3849 16.7314L14.6219 4.13512L14.6363 3.08503C14.6379 2.96411 14.7365 2.86865 14.8558 2.86865L20.8238 2.90366C20.9464 2.90366 21.0434 3.00548 21.0418 3.1264L20.7904 15.0783L20.7888 15.0831Z" fill="#2A2825"/>
                 <path d="M4.22297 16.7998C2.75444 16.1491 1.67094 14.9256 1.10453 13.5653C0.538113 12.2049 0.45697 10.7141 0.652668 9.2758C0.756086 8.51528 0.939057 7.74839 1.35591 7.07697C2.02097 6.00142 3.23494 5.25681 4.53164 4.81928C5.82834 4.38174 7.21891 4.21945 8.59676 4.06194C9.87755 3.91397 11.1583 3.76601 12.4391 3.61963" stroke="#2A2825" strokeWidth="1.11373" strokeMiterlimit="10" strokeLinecap="round"/>
               </g>
               <defs>
                 <clipPath id="clip0_99_604">
                   <rect width="21.04" height="29.132" fill="white"/>
                 </clipPath>
               </defs>
             </svg>
           </div>
           <div 
             className={`grid transition-[grid-template-columns] duration-300 ease-in-out ${
               isCollapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
             }`}
           >
             <div className="overflow-hidden">
               <span className="font-heading text-2xl font-bold tracking-tight text-neutral-900 whitespace-nowrap">
                 UNEA
               </span>
             </div>
           </div>
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 flex flex-col px-4 pt-2 gap-6 overflow-hidden">
        
        <nav className="flex flex-col gap-3 w-full">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center h-[40px] rounded-[100px] transition-all duration-300 ease-in-out ${
                  active
                    ? 'bg-[linear-gradient(89.26deg,#FFDC8E_5.71%,#FFFCF5_114.82%)]'
                    : 'hover:bg-cream-100'
                } ${isCollapsed ? 'pl-4 pr-0' : 'px-3'}`}
                title={isCollapsed ? item.label : undefined}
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
                    isCollapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
                  }`}
                >
                  <div className="flex items-center justify-between overflow-hidden pl-3">
                    <span className={`whitespace-nowrap font-bold text-[16px] leading-[140%] tracking-[-0.02em] ${
                      active ? 'text-neutral-700' : 'text-neutral-500 group-hover:text-neutral-700'
                    }`}>
                      {item.label}
                    </span>
                    
                    {item.badge && (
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

      {/* Footer Section */}
      <div className={`flex flex-col pb-6 px-4 gap-6 transition-all duration-300 ${isCollapsed ? 'items-center px-2' : ''}`}>
        
        {/* Footer Menu */}
        <div className="flex flex-col w-full">
          {/* Divider */}
          <div className={`h-px w-full bg-neutral-700 mb-6 transition-opacity duration-300 ${isCollapsed ? 'opacity-0' : 'opacity-100'}`} />
          
          <nav className="flex flex-col w-full">
            {footerItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center h-[40px] rounded-[100px] transition-all duration-300 ease-in-out hover:bg-cream-100 ${
                  isCollapsed ? 'pl-4 pr-0' : 'px-3'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <span className="material-symbols-outlined shrink-0 text-[24px] text-neutral-700">
                  {item.icon}
                </span>
                <div 
                  className={`grid transition-[grid-template-columns] duration-300 ease-in-out ${
                    isCollapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
                  }`}
                >
                  <div className="overflow-hidden pl-3">
                    <span 
                      className="whitespace-nowrap font-normal text-[12px] leading-[150%] tracking-[-0.02em] text-neutral-700"
                    >
                      {item.label}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </nav>
        </div>

        {/* Divider before Profile */}
        <div className={`h-px w-full bg-neutral-700 transition-opacity duration-300 ${isCollapsed ? 'opacity-0' : 'opacity-100'}`} />

        {/* User Profile */}
        <div className={`flex items-center transition-all duration-300 ${isCollapsed ? 'justify-center w-full' : 'justify-between gap-1'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            {user?.image ? (
               <img
                 src={user.image}
                 alt="Profile"
                 className="h-[53px] w-[53px] shrink-0 rounded-full object-cover border border-neutral-200"
               />
            ) : (
              <div className="flex h-[53px] w-[53px] shrink-0 items-center justify-center rounded-full bg-neutral-200 text-lg font-medium text-neutral-600">
                 {user?.firstName?.charAt(0) || user?.name?.charAt(0) || 'U'}
              </div>
            )}
            
            <div 
              className={`grid transition-[grid-template-columns] duration-300 ease-in-out ${
                isCollapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
              }`}
            >
              <div className="flex flex-col overflow-hidden min-w-[150px]">
                <span className="truncate text-[14px] font-medium leading-[150%] tracking-[-0.02em] text-neutral-700">
                  {user?.name || user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User Name'}
                </span>
                <span className="truncate text-[14px] font-normal leading-[150%] tracking-[-0.02em] text-neutral-700">
                  {user?.email || 'email@example.com'}
                </span>
              </div>
            </div>
          </div>
          
           <div
             className={`grid transition-[grid-template-columns] duration-300 ease-in-out ${
               isCollapsed ? 'grid-cols-[0fr]' : 'grid-cols-[1fr]'
             }`}
           >
             <div className="relative overflow-visible" ref={menuRef}>
               <button
                 onClick={() => setIsMenuOpen(!isMenuOpen)}
                 title={t('more_options')}
                 className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-cream-100 text-neutral-700 ml-1"
               >
                 <span className="material-symbols-outlined">more_horiz</span>
               </button>

               {isMenuOpen && (
                 <div className="absolute bottom-full right-0 mb-2 min-w-40 rounded-lg border border-neutral-200 bg-white py-1 shadow-medium">
                   <button
                     onClick={() => {
                       setIsMenuOpen(false);
                       signOut();
                     }}
                     className="flex w-full items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-cream-100"
                   >
                     <span className="material-symbols-outlined text-[20px]">logout</span>
                     {t('logout')}
                   </button>
                 </div>
               )}
             </div>
           </div>
        </div>
      </div>
    </aside>
  );
}
