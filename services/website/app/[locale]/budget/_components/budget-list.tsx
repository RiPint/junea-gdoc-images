'use client';

import { useTranslations } from 'next-intl';

type BudgetItem = {
  id: string;
  title: string;
  currentAmount: number;
  totalAmount?: number;
  status: 'deposit_paid' | 'paid' | 'pending' | 'to_pay';
  percentage: number;
};

const MOCK_BUDGET_ITEMS: BudgetItem[] = [
  { id: '1', title: 'Traiteur', currentAmount: 2450, totalAmount: 8000, status: 'deposit_paid', percentage: 30 },
  { id: '2', title: 'Lieu', currentAmount: 10000, totalAmount: 10000, status: 'paid', percentage: 100 },
  { id: '3', title: 'Photographe', currentAmount: 0, status: 'pending', percentage: 0 },
  { id: '4', title: 'Robe', currentAmount: 0, totalAmount: 3500, status: 'to_pay', percentage: 0 },
  { id: '5', title: 'Fleuriste', currentAmount: 500, totalAmount: 2000, status: 'deposit_paid', percentage: 25 },
  { id: '6', title: 'DJ', currentAmount: 800, totalAmount: 1500, status: 'deposit_paid', percentage: 53 },
  { id: '7', title: 'Décoration', currentAmount: 1200, totalAmount: 1200, status: 'paid', percentage: 100 },
  { id: '8', title: 'Faire-part', currentAmount: 0, totalAmount: 400, status: 'to_pay', percentage: 0 },
];

export function BudgetList() {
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

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' €';
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Filter Bar */}
      <div className="flex items-center gap-2 pb-2">
        <button className="flex items-center gap-1 rounded-2xl border border-[#E5DFD1] bg-cream-50 px-3 py-1.5 text-xs text-neutral-900">
          <span>{t('status')} : {t('all')}</span>
          <span className="material-symbols-outlined text-[12px]">keyboard_arrow_down</span>
        </button>
      </div>

      {/* Budget Table */}
      <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-50 text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-normal min-w-[200px]">{t('title')}</th>
                <th className="px-4 py-3 font-normal min-w-[150px]">{t('status')}</th>
                <th className="px-4 py-3 font-normal min-w-[180px]">{t('amount')}</th>
                <th className="px-4 py-3 font-normal min-w-[200px]">{t('progress')}</th>
                <th className="w-10 px-4 py-3 font-normal"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD1]">
              {MOCK_BUDGET_ITEMS.map((item) => (
                <tr
                  key={item.id}
                  className="bg-[#FFFCF5] hover:bg-[#F6F2E9] transition-colors group"
                >
                  <td className="px-4 py-3">
                    <span className="font-medium text-neutral-900">{item.title}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-3 py-0.5 text-[11px] font-medium ${statusStyles[item.status]}`}>
                      {statusLabels[item.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-baseline gap-1">
                      <span className="font-bold text-neutral-900">
                        {formatCurrency(item.currentAmount)}
                      </span>
                      <span className="text-neutral-400">
                        / {item.totalAmount ? formatCurrency(item.totalAmount) : '-'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F6F2E9]">
                        <div
                          className="h-full rounded-full bg-[#FFDC8E]"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <span className="text-xs text-neutral-400 w-8">{item.percentage}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-neutral-400 hover:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="material-symbols-outlined">more_horiz</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


