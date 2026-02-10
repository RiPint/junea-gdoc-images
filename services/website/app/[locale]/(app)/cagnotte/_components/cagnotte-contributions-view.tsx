'use client';

import { useTranslations } from 'next-intl';
import type { Contribution, CagnotteStats } from './cagnotte-types';

type CagnotteContributionsViewProps = {
  contributions: Contribution[];
  stats: CagnotteStats;
};

const STATUS_COLORS: Record<string, string> = {
  completed: 'text-green-600 bg-green-50',
  pending: 'text-amber-600 bg-amber-50',
  processing: 'text-blue-600 bg-blue-50',
  failed: 'text-red-600 bg-red-50',
  refunded: 'text-neutral-600 bg-neutral-100',
};

export function CagnotteContributionsView({ contributions, stats }: CagnotteContributionsViewProps) {
  const t = useTranslations('cagnotte.builder.contributions');

  if (contributions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="material-symbols-outlined text-[48px] text-neutral-300 mb-4">
          account_balance_wallet
        </span>
        <h3 className="text-lg font-bold text-neutral-700 mb-1">{t('empty')}</h3>
        <p className="text-sm text-neutral-500 max-w-[300px]">{t('empty_description')}</p>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] space-y-6 pb-8">
      {/* Stats Summary */}
      <div className="flex gap-4">
        <StatCard
          label={t('title')}
          value={`${stats.totalAmount.toLocaleString('fr-FR')} €`}
          sub={t('table.amount')}
        />
        <StatCard
          label={t('table.status')}
          value={String(stats.count)}
          sub="contributions"
        />
      </div>

      {/* Table */}
      <div className="border border-[#E5DFD1] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-cream-100 text-left">
              <th className="px-4 py-2.5 text-[10px] font-medium text-neutral-500 uppercase tracking-wider">{t('table.name')}</th>
              <th className="px-4 py-2.5 text-[10px] font-medium text-neutral-500 uppercase tracking-wider">{t('table.amount')}</th>
              <th className="px-4 py-2.5 text-[10px] font-medium text-neutral-500 uppercase tracking-wider">{t('table.message')}</th>
              <th className="px-4 py-2.5 text-[10px] font-medium text-neutral-500 uppercase tracking-wider">{t('table.date')}</th>
              <th className="px-4 py-2.5 text-[10px] font-medium text-neutral-500 uppercase tracking-wider">{t('table.status')}</th>
            </tr>
          </thead>
          <tbody>
            {contributions.map((c) => (
              <tr key={c.id} className="border-t border-[#E5DFD1]">
                <td className="px-4 py-3">
                  <div className="text-sm font-medium text-neutral-900">{c.contributorName}</div>
                  <div className="text-[10px] text-neutral-400">{c.contributorEmail}</div>
                </td>
                <td className="px-4 py-3 text-sm font-bold text-neutral-700">
                  {c.amount.toLocaleString('fr-FR')} €
                </td>
                <td className="px-4 py-3 text-xs text-neutral-500 max-w-[200px] truncate">
                  {c.message || '—'}
                </td>
                <td className="px-4 py-3 text-xs text-neutral-500">
                  {new Date(c.createdAt).toLocaleDateString('fr-FR')}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_COLORS[c.paymentStatus] || STATUS_COLORS.pending}`}>
                    {t(`status.${c.paymentStatus}` as Parameters<typeof t>[0])}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="flex-1 rounded-xl border border-[#E5DFD1] bg-cream-50 p-4">
      <p className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-bold text-neutral-900 tracking-[-0.03em]">{value}</p>
      <p className="text-[10px] text-neutral-400">{sub}</p>
    </div>
  );
}
