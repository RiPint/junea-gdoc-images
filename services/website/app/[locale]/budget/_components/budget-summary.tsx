'use client';

import { useTranslations } from 'next-intl';

export function BudgetSummary() {
  const t = useTranslations('budget');

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Total Budget Card */}
      <div className="flex flex-col items-center gap-6 rounded-2xl bg-cream-50 p-6 shadow-sm">
        <div className="w-full space-y-1">
          <h3 className="font-heading text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-900">
            {t('total.title')}
          </h3>
          <p className="text-xs text-neutral-600">{t('total.subtitle')}</p>
        </div>

        <div className="flex flex-col items-center gap-2 w-full">
           <h4 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
             18 456€
           </h4>
           
           <div className="flex items-center gap-2 rounded-xl border border-[#E5DFD1] bg-white px-2 py-1">
             <span className="text-lg">🍰</span>
             <span className="text-sm font-medium text-neutral-900">{t('total.cost_per_guest')}</span>
             <span className="font-heading text-base font-bold text-neutral-900 ml-2">129 €</span>
           </div>
        </div>

        {/* Donut Chart */}
        <div className="relative h-[140px] w-[140px] flex items-center justify-center">
           {/* Custom SVG Donut based on CSS export */}
           <svg width="140" height="140" viewBox="0 0 140 140" className="transform -rotate-90">
             {/* Background Circle */}
             <circle cx="70" cy="70" r="52" fill="none" stroke="#F6F2E9" strokeWidth="33" />
             {/* Progress Circle (Partial) */}
             <circle 
               cx="70" 
               cy="70" 
               r="52" 
               fill="none" 
               stroke="#FF696C" 
               strokeWidth="33" 
               strokeDasharray="327" /* Circumference approx 2*PI*52 = 327 */
               strokeDashoffset="200" /* Adjust for percentage */
               strokeLinecap="round"
             />
           </svg>
        </div>

        <div className="flex w-full gap-4 border-t border-cream-100 pt-4">
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="font-heading text-2xl font-bold text-neutral-900">6 550€</span>
            <span className="text-xs text-neutral-400">{t('total.paid')}</span>
          </div>
          <div className="h-full w-px bg-cream-100" />
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="font-heading text-base font-bold text-neutral-900">11 906€</span>
            <span className="text-xs text-neutral-400">{t('total.remaining')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}


