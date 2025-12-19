'use client';

import { ViewTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';

export function PageHeader() {
  const t = useTranslations('common');
  const { data: session } = useSession();

  const userName = session?.user?.name || 'Guest';

  return (
    <div className="flex items-center justify-between w-full">
      <ViewTransition name="header-greeting">
        <h1 className="font-heading text-[40px] font-medium leading-[120%] tracking-[-0.03em] text-neutral-400">
          {t('greeting')}, <span className="text-neutral-900 font-bold">{userName}</span>
        </h1>
      </ViewTransition>

      <div className="flex items-center gap-6">
        <ViewTransition name="header-chat">
          <button className="rounded-full bg-cream-100 p-2 relative">
            <span className="material-symbols-outlined text-neutral-900">chat_bubble</span>
          </button>
        </ViewTransition>
        <ViewTransition name="header-notifications">
          <button className="rounded-full bg-cream-100 p-2 relative">
            <span className="material-symbols-outlined text-neutral-900">notifications</span>
            <span className="absolute -top-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#FF8183] text-[10px] font-bold text-white">
              2
            </span>
          </button>
        </ViewTransition>
        <ViewTransition name="header-avatar">
          <div className="h-[53px] w-[53px] rounded-full bg-neutral-200 overflow-hidden border border-neutral-200">
            <img src="https://i.pravatar.cc/150?u=yohan" alt="Profile" className="h-full w-full object-cover" />
          </div>
        </ViewTransition>
      </div>
    </div>
  );
}


