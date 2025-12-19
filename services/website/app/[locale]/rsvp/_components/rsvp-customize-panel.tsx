'use client';

import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { FormConfig } from './rsvp-types';

type RsvpCustomizePanelProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
  onClose: () => void;
};

export function RsvpCustomizePanel({ config, onConfigChange, onClose }: RsvpCustomizePanelProps) {
  const t = useTranslations('rsvp.builder.panel');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        onConfigChange({ ...config, coverImage: result });
      };
      reader.readAsDataURL(file);
    }
  }

  function handleUploadClick() {
    fileInputRef.current?.click();
  }

  function handleRemoveCover() {
    onConfigChange({ ...config, coverImage: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <div className="w-[314px] h-full bg-cream-50 border-l border-[#E5DFD1] flex flex-col">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-5 py-3.5">
        <span className="text-sm font-medium text-neutral-900">{t('title')}</span>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-cream-100 rounded transition-colors"
        >
          <span className="material-symbols-outlined text-[18px] text-neutral-900">close</span>
        </button>
      </div>

      {/* Panel Content */}
      <div className="flex-1 px-4 py-4 space-y-6 overflow-y-auto">
        {/* Theme Select */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('theme')}
          </label>
          <div className="relative">
            <select
              value={config.theme}
              onChange={(e) => onConfigChange({ ...config, theme: e.target.value })}
              className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-400 font-medium appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-neutral-300"
            >
              <option value="elegant">{t('themes.elegant')}</option>
              <option value="dolce_vita">{t('themes.dolce_vita')}</option>
              <option value="romantique">{t('themes.romantique')}</option>
              <option value="boheme">{t('themes.boheme')}</option>
            </select>
            <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-neutral-400 pointer-events-none">
              keyboard_arrow_down
            </span>
          </div>
        </div>

        {/* Cover Image Upload */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('cover')}
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          {config.coverImage ? (
            <div className="relative w-full h-[149px] rounded-xl overflow-hidden group">
              <div 
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url(${config.coverImage})` }}
              />
              <button
                onClick={handleRemoveCover}
                className="absolute top-2 right-2 px-1.5 pt-1.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove cover"
              >
                <span className="material-symbols-outlined text-white text-[16px]">close</span>
              </button>
            </div>
          ) : (
            <div 
              onClick={handleUploadClick}
              className="w-full h-[149px] border border-dashed border-[#E5DFD1] rounded-xl bg-cream-50 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-cream-100/50 transition-colors"
            >
              <span className="material-symbols-outlined text-2xl text-neutral-500 rotate-180">
                publish
              </span>
              <p className="text-sm text-neutral-400 font-medium text-center px-8 leading-[150%]">
                {t('cover_placeholder')}
              </p>
            </div>
          )}
        </div>

        {/* Helper Text */}
        <p className="text-xs text-neutral-400 leading-[150%] tracking-[-0.02em]">
          {t('cover_help')}
        </p>
      </div>
    </div>
  );
}
