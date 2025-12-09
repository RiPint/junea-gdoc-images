'use client';

import { useTranslations } from 'next-intl';

export function PageHeader() {
  const t = useTranslations('guests'); // Reusing translations from guests for common header
  
  return (
    <div className="flex items-center justify-between w-full">
      <h1 className="font-heading text-[40px] font-medium leading-[120%] tracking-[-0.03em] text-neutral-400">
        Bonjour, <span className="text-neutral-900 font-bold">Yohan & Léa</span>
      </h1>
      
      <div className="flex items-center gap-6">
         <button className="rounded-full bg-cream-100 p-2 relative">
            <span className="material-symbols-outlined text-neutral-900">chat_bubble</span>
         </button>
         <button className="rounded-full bg-cream-100 p-2 relative">
            <span className="material-symbols-outlined text-neutral-900">notifications</span>
            <span className="absolute -top-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#FF8183] text-[10px] font-bold text-white">
              2
            </span>
         </button>
         <div className="h-[53px] w-[53px] rounded-full bg-neutral-200 overflow-hidden border border-neutral-200">
            {/* User avatar placeholder */}
            <img src="https://i.pravatar.cc/150?u=yohan" alt="Profile" className="h-full w-full object-cover" />
         </div>
      </div>
    </div>
  );
}

