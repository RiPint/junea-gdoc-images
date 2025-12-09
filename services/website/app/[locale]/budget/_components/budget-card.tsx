'use client';

import { useTranslations } from 'next-intl';

interface BudgetCardProps {
  title: string;
  currentAmount: number;
  totalAmount?: number; // optional if "/"
  status: 'deposit_paid' | 'paid' | 'pending' | 'to_pay';
  percentage: number;
}

export function BudgetCard({ title, currentAmount, totalAmount, status, percentage }: BudgetCardProps) {
  const t = useTranslations('budget');

  const statusStyles = {
    deposit_paid: 'bg-[#FAE19E] text-[#BA8100]',
    paid: 'bg-[#DDFFCB] text-[#48782E]',
    pending: 'bg-[#FFC2C3] text-[#FF696C]',
    to_pay: 'bg-[#F6F2E9] text-[#7E7C77]',
  };

  const statusLabels = {
    deposit_paid: t('deposit_paid'),
    paid: t('paid'),
    pending: t('pending'),
    to_pay: t('to_pay'),
  };

  const progressColor = {
    deposit_paid: 'bg-[#FFDC8E]',
    paid: 'bg-[#FFDC8E]', // Using yellow for all progress bars as per screenshot/css export (Rectangle 2 background: #FFDC8E)
    pending: 'bg-[#FFDC8E]',
    to_pay: 'bg-[#FFDC8E]',
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).replace('€', ' €');
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-cream-50 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-2xl font-bold tracking-tight text-neutral-900">
          {title}
        </h3>
        <button className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-600">
          {t('modify')}
          <span className="material-symbols-outlined text-[12px]">chevron_right</span>
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span className="font-heading text-2xl font-bold text-neutral-900">
            {formatCurrency(currentAmount).replace('€', '')}€
          </span>
          {totalAmount !== undefined && (
            <span className="text-sm text-neutral-400">
              / {formatCurrency(totalAmount).replace('€', '')}€
            </span>
          )}
          {totalAmount === undefined && (
             <span className="text-sm text-neutral-400">/ -</span>
          )}
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusStyles[status]}`}>
          {statusLabels[status]}
        </span>
      </div>

      <div className="h-4 w-full overflow-hidden rounded-full bg-[#F6F2E9]">
        <div 
          className={`h-full rounded-full ${progressColor[status]}`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

