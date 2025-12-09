'use client';

import { useTranslations } from 'next-intl';

export function BudgetSummary() {
  const t = useTranslations('budget');

  const topExpenses = [
    { icon: '🏰', label: 'Lieu & Location', amount: 10000 },
    { icon: '🍱', label: 'Traiteur', amount: 8000 },
    { icon: '👗', label: 'Robe', amount: 3500 },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount).replace('€', ' €');
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Total Budget Card */}
      <div className="flex flex-col items-center gap-6 rounded-2xl bg-cream-50 p-6 shadow-sm h-[415px]">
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

      {/* Top Expenses Card */}
      <div className="flex flex-col gap-4 rounded-2xl bg-cream-50 p-6 shadow-sm h-[236px]">
        <div className="w-full space-y-1">
          <h3 className="font-heading text-[25px] font-bold leading-[120%] tracking-[-0.03em] text-neutral-900">
            {t('top_expenses.title')}
          </h3>
          <p className="text-xs text-neutral-600">{t('top_expenses.subtitle')}</p>
        </div>

        <div className="flex flex-col gap-3">
          {topExpenses.map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-xl border border-[#E5DFD1] bg-white p-2">
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-cream-50 text-sm">
                  {item.icon}
                </div>
                <span className="text-sm font-medium text-neutral-900">{item.label}</span>
              </div>
              <span className="font-heading text-base font-bold text-neutral-900">
                {formatCurrency(item.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

