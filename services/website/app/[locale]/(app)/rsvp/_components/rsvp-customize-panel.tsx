'use client';

import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { FormConfig } from './rsvp-types';

type RsvpCustomizePanelProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
};

export function RsvpCustomizePanel({ config, onConfigChange }: RsvpCustomizePanelProps) {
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
      <div className="flex items-center px-5 py-3.5 border-b border-[#E5DFD1]">
        <span className="text-sm font-medium text-neutral-900">{t('title')}</span>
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
                title="Supprimer l'image"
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

        {/* Divider */}
        <div className="w-full h-px bg-[#E5DFD1]" />

        {/* Guest Options Section */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em] uppercase">
            Options invités
          </h4>

          {/* Allow +1 Toggle */}
          <ToggleOption
            label="Autoriser les +1"
            description="Les invités peuvent ajouter un accompagnant"
            enabled={config.allowPlusOne}
            onChange={(enabled) => onConfigChange({ ...config, allowPlusOne: enabled })}
          />

          {/* Allow Children Toggle */}
          <ToggleOption
            label="Autoriser les enfants"
            description="Les invités peuvent ajouter des enfants"
            enabled={config.allowChildren}
            onChange={(enabled) => onConfigChange({ ...config, allowChildren: enabled })}
          />
        </div>
      </div>
    </div>
  );
}

type ToggleOptionProps = {
  label: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
};

function ToggleOption({ label, description, enabled, onChange }: ToggleOptionProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1">
        <p className="text-sm font-medium text-neutral-900">{label}</p>
        <p className="text-[11px] text-neutral-500 leading-[150%]">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`relative w-[38px] h-[22px] rounded-full transition-colors ${
          enabled ? 'bg-neutral-800' : 'bg-neutral-300'
        }`}
        title={enabled ? 'Désactiver' : 'Activer'}
      >
        <span
          className={`absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white transition-all ${
            enabled ? 'right-[2px]' : 'left-[2px]'
          }`}
        />
      </button>
    </div>
  );
}
