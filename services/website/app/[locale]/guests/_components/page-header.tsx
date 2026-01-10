'use client';

import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { AuthControls } from '../../_components/auth-controls/auth-controls';

export function PageHeader() {
  const t = useTranslations('common');
  const { data: session } = useSession();

  const userName = session?.user?.name || 'Guest';

  return (
    <div className="flex flex-col gap-6 rounded-2xl bg-[#FFFCF5] p-6">
      {/* Top Row - Greeting and Actions */}
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[40px] font-medium leading-[120%] tracking-[-0.03em] text-neutral-400">
          {t('greeting')}, <span className="text-neutral-800">{userName}</span>
        </h1>

        <div className="flex items-center gap-7">
          <div className="flex items-center gap-3.5">
            <button 
              className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100" 
              title="Messages"
            >
              <span className="material-symbols-outlined text-2xl text-neutral-700">chat_bubble</span>
            </button>
            <div className="relative">
              <button 
                className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100" 
                title="Notifications"
              >
                <span className="material-symbols-outlined text-2xl text-neutral-700">notifications</span>
              </button>
              <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF8183] px-1 text-sm font-medium text-cream-50">
                2
              </span>
            </div>
          </div>
          <AuthControls />
        </div>
      </div>

    </div>
  );
}
