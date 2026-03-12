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

  const accentColor = config.accentColor || '#FF696C';
  const progress = config.goal > 0 ? Math.min(100, (stats.totalAmount / config.goal) * 100) : 0;
  const dividerColor = `${config.textColor || '#000000'}20`;

  return (
    <>
      {config.coverImage && (
        <div
          className="w-full bg-cover"
          style={{
            backgroundImage: `url(${config.coverImage})`,
            height: `${config.coverImageHeight}px`,
            backgroundPosition: config.coverImagePosition,
          }}
        />
      )}

      <div className="max-w-[700px] space-y-6 p-6 pb-8">
        {/* Live Preview: Title, Description, Progress */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold tracking-[-0.03em]">
            {config.title || t('form.title_placeholder')}
          </h2>
          {config.description && (
            <p className="text-sm opacity-70 leading-[150%]">{config.description}</p>
          )}
          <div className="space-y-1.5">
            <div className="flex items-end justify-between">
              <span className="text-xl font-bold">
                {stats.totalAmount.toLocaleString('fr-FR')} €
              </span>
              <span className="text-xs opacity-50">
                / {config.goal.toLocaleString('fr-FR')} €
              </span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: dividerColor }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, backgroundColor: accentColor }}
              />
            </div>
          </div>
        </div>

        <div className="w-full h-px" style={{ backgroundColor: dividerColor }} />

        {/* Editing Controls */}
        <div className="space-y-3">
          <div>
            <label className="text-[10px] font-medium tracking-[-0.02em] opacity-70">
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
            <label className="text-[10px] font-medium tracking-[-0.02em] opacity-70">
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
              <label className="text-[10px] font-medium tracking-[-0.02em] opacity-70">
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
              <label className="text-[10px] font-medium tracking-[-0.02em] opacity-70">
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

        {/* Gift List */}
        {(config.mode === 'gift_list' || config.mode === 'both') && (
          <>
            <div className="w-full h-px" style={{ backgroundColor: dividerColor }} />
            <GiftListEditor items={items} onItemsChange={onItemsChange} />
          </>
        )}
      </div>
    </>
  );
}
