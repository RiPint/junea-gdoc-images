'use client';

import { useTranslations } from 'next-intl';
import { ThemeCards } from '@/components/theme-cards/theme-cards';
import { FontDropdown } from '@/components/font-dropdown/font-dropdown';
import { ColorPicker } from '@/components/color-picker/color-picker';
import { CoverImageEditor } from '@/components/cover-image-editor/cover-image-editor';
import { CAGNOTTE_THEMES, cagnotteThemePresets } from './cagnotte-themes';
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

const TITLE_FONTS = ['Instrument Serif', 'Anton', 'IM Fell French Canon', 'Just Another Hand', 'Playfair Display', 'Cormorant Garamond'];

export function CagnotteCustomizePanel({ config, onConfigChange }: CagnotteCustomizePanelProps) {
  const t = useTranslations('cagnotte.builder');

  return (
    <div className="px-5 py-4 space-y-5">
      {/* Cover Image */}
      <CoverImageEditor
        coverImage={config.coverImage}
        height={config.coverImageHeight}
        position={config.coverImagePosition}
        onImageChange={(img) => onConfigChange({ ...config, coverImage: img })}
        onHeightChange={(h) => onConfigChange({ ...config, coverImageHeight: h })}
        onPositionChange={(p) => onConfigChange({ ...config, coverImagePosition: p })}
        labels={{
          title: t('panel.cover'),
          placeholder: t('panel.cover_placeholder'),
          help: t('panel.cover_help'),
        }}
      />

      {/* Theme */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {t('panel.theme')}
        </label>
        <ThemeCards
          themes={CAGNOTTE_THEMES}
          selectedTheme={config.theme}
          onSelect={(themeId) => {
            const preset = cagnotteThemePresets[themeId];
            if (preset) {
              onConfigChange({
                ...config,
                theme: themeId,
                titleFont: preset.font,
                backgroundColor: preset.backgroundColor,
                textColor: preset.textColor,
                accentColor: preset.accentColor,
              });
            } else {
              onConfigChange({ ...config, theme: themeId });
            }
          }}
        />
      </div>

      {/* Typography */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {t('panel.typography')}
        </label>
        <FontDropdown
          value={config.titleFont || 'Instrument Serif'}
          onChange={(font) => onConfigChange({ ...config, titleFont: font, theme: '' })}
          fonts={TITLE_FONTS}
        />
      </div>

      {/* Color Selection */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {t('panel.color_selection')}
        </label>
        <div className="space-y-2">
          <ColorPicker
            label={t('panel.background_color')}
            value={config.backgroundColor || '#F6F2E9'}
            onChange={(color) => onConfigChange({ ...config, backgroundColor: color, theme: '' })}
          />
          <ColorPicker
            label={t('panel.text_color')}
            value={config.textColor || '#000000'}
            onChange={(color) => onConfigChange({ ...config, textColor: color, theme: '' })}
          />
          <ColorPicker
            label={t('panel.accent_color')}
            value={config.accentColor || '#E2D3B2'}
            onChange={(color) => onConfigChange({ ...config, accentColor: color, theme: '' })}
          />
        </div>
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
  );
}
