'use client';

import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { ThemeCards } from '@/components/theme-cards/theme-cards';
import { CAGNOTTE_THEMES } from './cagnotte-themes';
import type { CagnotteConfig, CagnotteMode } from './cagnotte-types';

type CagnotteCustomizePanelProps = {
  config: CagnotteConfig;
  onConfigChange: (config: CagnotteConfig) => void;
};

const MODE_OPTIONS: { id: CagnotteMode; icon: string }[] = [
  { id: 'free', icon: 'volunteer_activism' },
  { id: 'gift_list', icon: 'redeem' },
  { id: 'both', icon: 'celebration' },
];

export function CagnotteCustomizePanel({ config, onConfigChange }: CagnotteCustomizePanelProps) {
  const t = useTranslations('cagnotte.builder');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onConfigChange({ ...config, coverImage: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  function handleRemoveCover() {
    onConfigChange({ ...config, coverImage: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="w-[314px] h-full bg-cream-50 border-l border-[#E5DFD1] flex flex-col">
      <div className="relative">
        <div className="flex items-center px-5 py-3.5">
          <span className="material-symbols-outlined text-[18px] mr-1">palette</span>
          <span className="text-sm font-medium text-neutral-800">{t('panel.title')}</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#E5DFD1]" />
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Cover Image */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('panel.cover')}
          </label>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
          {config.coverImage ? (
            <div className="flex items-end gap-3">
              <div className="relative w-[145px] h-[79px] rounded-lg overflow-hidden border border-dashed border-[#E5DFD1] group">
                <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${config.coverImage})` }} />
                <button
                  onClick={handleRemoveCover}
                  className="absolute top-1 right-1 p-0.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Supprimer"
                >
                  <span className="material-symbols-outlined text-white text-[14px]">close</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-1 bg-[#FF696C] text-cream-50 text-xs font-normal rounded-full hover:bg-[#e85c5f] transition-colors"
              >
                Changer
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-[145px] h-[79px] border border-dashed border-[#E5DFD1] rounded-lg bg-cream-50 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-cream-100/50 transition-colors"
            >
              <span className="material-symbols-outlined text-lg text-neutral-500 rotate-180">publish</span>
              <p className="text-[10px] text-neutral-400 font-medium text-center px-2 leading-[150%]">
                {t('panel.cover_placeholder')}
              </p>
            </div>
          )}
          <p className="text-[10px] text-neutral-400 leading-[150%] tracking-[-0.02em] pt-1">
            {t('panel.cover_help')}
          </p>
        </div>

        {/* Theme */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('panel.theme')}
          </label>
          <ThemeCards
            themes={CAGNOTTE_THEMES}
            selectedTheme={config.theme}
            onSelect={(themeId) => onConfigChange({ ...config, theme: themeId })}
          />
        </div>

        {/* Mode */}
        <div className="space-y-2">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('mode.label')}
          </label>
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onConfigChange({ ...config, mode: opt.id })}
              className={`w-full flex items-center gap-2 p-2.5 rounded-xl border transition-colors text-left ${
                config.mode === opt.id
                  ? 'border-[#FF696C] bg-[#FFF0F0]'
                  : 'border-[#E5DFD1] hover:border-neutral-300'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] text-neutral-700">{opt.icon}</span>
              <div>
                <span className="text-xs font-medium text-neutral-900 block">{t(`mode.${opt.id}`)}</span>
                <span className="text-[10px] text-neutral-500">{t(`mode.${opt.id}_description`)}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
