'use client';

import { useTranslations } from 'next-intl';

export function StatsOverview() {
  const t = useTranslations('guests.stats');

  const stats = [
    { label: t('total'), value: 142 },
    { label: t('responded'), value: 80 },
    { label: t('pending'), value: 52 },
    { label: t('declined'), value: 10 },
  ];

  return (
    <div className="grid grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-6 shadow-sm">
           <p className="text-sm font-medium text-neutral-900 mb-2">{stat.label}</p>
           <p className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
             {stat.value}
           </p>
        </div>
      ))}
    </div>
  );
}

