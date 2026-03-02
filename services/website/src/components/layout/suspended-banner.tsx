'use client';

import { useWedding } from '@/hooks/use-wedding';
import { useTranslations } from 'next-intl';

export function SuspendedBanner() {
  const { data: wedding } = useWedding();
  const t = useTranslations('dashboard.suspended');

  if (!wedding || wedding.status !== 'suspended') {
    return null;
  }

  return (
    <div className="border-b border-red-200 bg-red-50 px-4 py-3">
      <div className="mx-auto flex max-w-5xl items-center gap-3">
        <span className="material-symbols-outlined text-[20px] text-red-600">
          block
        </span>
        <div className="flex-1 text-sm text-red-800">
          <span className="font-medium">{t('title')}</span>
          {' — '}
          {t('description')}
        </div>
      </div>
    </div>
  );
}
