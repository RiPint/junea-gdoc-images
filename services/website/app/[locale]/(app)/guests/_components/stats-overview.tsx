'use client';

import { useTranslations } from 'next-intl';
import { useGuestStats } from '@/hooks/use-guests';

export function StatsOverview() {
  const t = useTranslations('guests.stats');
  const { data: stats, isLoading } = useGuestStats();

  const statItems = [
    { label: t('total'), value: stats?.total ?? 0 },
    { label: t('responded'), value: stats?.responded ?? 0 },
    { label: t('pending'), value: stats?.pending ?? 0 },
    { label: t('declined'), value: stats?.declined ?? 0 },
  ];

  return (
    <div className="flex gap-4">
      {statItems.map((stat) => (
        <div 
          key={stat.label} 
          className="flex-1 rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-4"
        >
          <div className="flex flex-col gap-[2.5px]">
            <p className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-neutral-800">
              {stat.label}
            </p>
            {isLoading ? (
              <div className="h-[42px] w-16 rounded bg-[#E5DFD1] animate-pulse" />
            ) : (
              <p className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-800">
                {stat.value}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
