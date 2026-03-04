'use client';

import { useTranslations } from 'next-intl';
import { GiftListEditor } from './gift-list-editor';
import type { CagnotteConfig, GiftItem, CagnotteStats } from './cagnotte-types';

type CagnotteMainViewProps = {
  config: CagnotteConfig;
  items: GiftItem[];
  stats: CagnotteStats;
  onConfigChange: (config: CagnotteConfig) => void;
  onItemsChange: (items: GiftItem[]) => void;
};

export function CagnotteMainView({ config, items, stats, onConfigChange, onItemsChange }: CagnotteMainViewProps) {
  const t = useTranslations('cagnotte.builder');

  return (
    <div
      className="max-w-[700px] space-y-6 pb-8 rounded-2xl p-6"
      style={{
        backgroundColor: config.backgroundColor || undefined,
        fontFamily: config.titleFont ? `'${config.titleFont}', sans-serif` : undefined,
        color: config.textColor || undefined,
      }}
    >
      {/* Stats Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E5DFD1] bg-cream-100 py-4">
        <div className="absolute -top-[7px] left-[205px] h-[109px] w-[174px] rounded-full bg-[#FFCE60] opacity-60 blur-[54px]" />
        <div className="absolute -top-[55px] left-[97px] h-[109px] w-[174px] rounded-full bg-[#F5B261] opacity-60 blur-[54px]" />
        <div className="relative flex flex-col items-center">
          <span className="text-sm font-medium tracking-[-0.02em] text-neutral-700">
            {t('stats.total_collected')}
          </span>
          <span className="text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-700">
            {stats.totalAmount.toLocaleString('fr-FR')} €
          </span>
          <span className="text-[11px] tracking-[-0.02em] text-neutral-500">
            {t('stats.contributions_count', { count: stats.count })}
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-3">
        <div>
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('form.title_label')}
          </label>
          <input
            type="text"
            value={config.title}
            onChange={(e) => onConfigChange({ ...config, title: e.target.value })}
            placeholder={t('form.title_placeholder')}
            className="w-full mt-1 px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
        </div>
        <div>
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('form.description_label')}
          </label>
          <textarea
            value={config.description}
            onChange={(e) => onConfigChange({ ...config, description: e.target.value })}
            placeholder={t('form.description_placeholder')}
            rows={3}
            className="w-full mt-1 px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 resize-none"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
              {t('form.objective_label')}
            </label>
            <input
              type="text"
              value={config.objective || ''}
              onChange={(e) => onConfigChange({ ...config, objective: e.target.value || null })}
              placeholder={t('form.objective_placeholder')}
              className="w-full mt-1 px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            />
          </div>
          <div className="w-[140px]">
            <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
              {t('form.goal_label')}
            </label>
            <input
              type="number"
              value={config.goal}
              onChange={(e) => onConfigChange({ ...config, goal: Number(e.target.value) || 0 })}
              placeholder={t('form.goal_placeholder')}
              className="w-full mt-1 px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            />
          </div>
        </div>
      </div>

      {/* Gift List (only in gift_list or both modes) */}
      {(config.mode === 'gift_list' || config.mode === 'both') && (
        <>
          <div className="w-full h-px bg-[#E5DFD1]" />
          <GiftListEditor items={items} onItemsChange={onItemsChange} />
        </>
      )}
    </div>
  );
}
