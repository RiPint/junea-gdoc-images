'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { BudgetItemModal } from './budget-item-modal';

export function BudgetHeader() {
  const t = useTranslations('budget');
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  function handleSuccess() {
    router.refresh();
  }

  return (
    <>
      <div className="flex items-end justify-between">
        <div className="space-y-1">
          <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
            {t('title')}
          </h2>
          <p className="text-sm text-neutral-600">
            {t('subtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-6 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-cream-100"
        >
          {t('new_budget')}
        </button>
      </div>

      <BudgetItemModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}


