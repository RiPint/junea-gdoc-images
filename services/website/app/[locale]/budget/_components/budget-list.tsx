'use client';

import { useTranslations } from 'next-intl';
import { BudgetCard } from './budget-card';

export function BudgetList() {
  const t = useTranslations('budget');

  return (
    <div className="flex flex-col gap-4">
      {/* Filter Bar */}
      <div className="flex items-center gap-2 pb-2">
        <button className="flex items-center gap-1 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-3 py-1.5 text-xs text-neutral-900">
          <span>{t('status')} : {t('all')}</span>
          <span className="material-symbols-outlined text-[12px]">keyboard_arrow_down</span>
        </button>
      </div>

      {/* Budget Grid */}
      <div className="grid grid-cols-2 gap-4">
        <BudgetCard 
          title="Traiteur" 
          currentAmount={2450} 
          totalAmount={8000} 
          status="deposit_paid" 
          percentage={30} 
        />
        <BudgetCard 
          title="Lieu" 
          currentAmount={10000} 
          totalAmount={10000} 
          status="paid" 
          percentage={100} 
        />
        <BudgetCard 
          title="Traiteur" 
          currentAmount={0} 
          status="pending" 
          percentage={0} 
        />
        <BudgetCard 
          title="Robe" 
          currentAmount={0} 
          totalAmount={3500} 
          status="to_pay" 
          percentage={0} 
        />
        <BudgetCard 
          title="Traiteur" 
          currentAmount={2450} 
          totalAmount={8000} 
          status="deposit_paid" 
          percentage={30} 
        />
        <BudgetCard 
          title="Traiteur" 
          currentAmount={2450} 
          totalAmount={8000} 
          status="deposit_paid" 
          percentage={30} 
        />
        <BudgetCard 
          title="Traiteur" 
          currentAmount={2450} 
          totalAmount={8000} 
          status="deposit_paid" 
          percentage={30} 
        />
        <BudgetCard 
          title="Traiteur" 
          currentAmount={2450} 
          totalAmount={8000} 
          status="deposit_paid" 
          percentage={30} 
        />
      </div>
    </div>
  );
}

