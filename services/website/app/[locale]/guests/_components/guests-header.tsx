'use client';

import { useTranslations } from 'next-intl';

export function GuestsHeader() {
  const t = useTranslations('guests');

  return (
    <div className="flex items-end justify-between">
      <div className="space-y-1">
        <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
          {t('title')}
        </h2>
        <p className="text-sm text-neutral-600">
          {t('subtitle')}
        </p>
      </div>
      
      <div className="flex gap-3">
        <button className="flex items-center gap-2 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-6 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-cream-100">
          {t('actions.import')}
        </button>
        <button className="flex items-center gap-2 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-6 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-cream-100">
          {t('actions.export')}
        </button>
      </div>
    </div>
  );
}

