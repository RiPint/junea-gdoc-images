'use client';

import { useState } from 'react';
import { ViewTransition } from 'react';
import { useTranslations } from 'next-intl';
import { BudgetItemModal } from './budget-item-modal';

export function BudgetHeader() {
  const t = useTranslations('budget');
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="flex items-end justify-between">
        <div className="space-y-1">
          <ViewTransition name="section-title">
            <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
              {t('title')}
            </h2>
          </ViewTransition>
          <ViewTransition name="section-subtitle">
            <p className="text-sm text-neutral-600">
              {t('subtitle')}
            </p>
          </ViewTransition>
        </div>

        <ViewTransition name="section-action">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-6 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-cream-100"
          >
            {t('new_budget')}
          </button>
        </ViewTransition>
      </div>

      <BudgetItemModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
