'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ThemeCards, type ThemeCardConfig } from '@/components/theme-cards/theme-cards';
import { FontDropdown } from '@/components/font-dropdown/font-dropdown';
import { ColorPicker } from '@/components/color-picker/color-picker';
import { CoverImageEditor } from '@/components/cover-image-editor/cover-image-editor';
import { BuilderSidebar, type BuilderSidebarTab } from '@/components/builder/builder-sidebar';
import { FormConfig } from './rsvp-types';

type RsvpCustomizePanelProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
};

type TabId = 'customize' | 'security';

const RSVP_THEMES: ThemeCardConfig[] = [
  {
    id: 'elegant',
    name: 'Instrument Serif',
    titleFont: 'Instrument Serif',
    bodyFont: 'Satoshi',
    colors: ['#F6F2E9', '#000000', '#E2D3B2'],
  },
  {
    id: 'dolce_vita',
    name: 'Anton',
    titleFont: 'Anton',
    bodyFont: 'Satoshi',
    colors: ['#F4F4E0', '#8096C5', '#E55133'],
  },
  {
    id: 'romantique',
    name: 'IM Fell French Canon',
    titleFont: 'IM Fell French Canon',
    bodyFont: 'Satoshi',
    colors: ['#FFEAE1', '#490013', '#695D23'],
  },
  {
    id: 'boheme',
    name: 'Just Another Hand',
    titleFont: 'Just Another Hand',
    bodyFont: 'Satoshi',
    colors: ['#F1F1D1', '#5D6623', '#8A3942'],
  },
];

const TITLE_FONTS = ['Instrument Serif', 'Anton', 'IM Fell French Canon', 'Just Another Hand', 'Playfair Display', 'Cormorant Garamond'];

const rsvpThemePresets: Record<string, {
  font: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
}> = {
  elegant:    { font: 'Instrument Serif',    backgroundColor: '#F6F2E9', textColor: '#000000', accentColor: '#E2D3B2' },
  dolce_vita: { font: 'Anton',               backgroundColor: '#F4F4E0', textColor: '#8096C5', accentColor: '#E55133' },
  romantique: { font: 'IM Fell French Canon', backgroundColor: '#FFEAE1', textColor: '#490013', accentColor: '#695D23' },
  boheme:     { font: 'Just Another Hand',    backgroundColor: '#F1F1D1', textColor: '#5D6623', accentColor: '#8A3942' },
};

export function RsvpCustomizePanel({ config, onConfigChange }: RsvpCustomizePanelProps) {
  const t = useTranslations('rsvp.builder.panel');
  const [activeTab, setActiveTab] = useState<TabId>('customize');

  const tabs: BuilderSidebarTab[] = [
    {
      id: 'customize',
      label: t('title'),
      icon: 'palette',
      content: (
        <CustomizeTabContent
          config={config}
          onConfigChange={onConfigChange}
          t={t}
        />
      ),
    },
    {
      id: 'security',
      label: t('security_tab'),
      icon: 'lock',
      content: (
        <SecurityTabContent
          config={config}
          onConfigChange={onConfigChange}
        />
      ),
    },
  ];

  return (
    <BuilderSidebar
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as TabId)}
    />
  );
}

type CustomizeTabContentProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
  t: ReturnType<typeof useTranslations>;
};

function CustomizeTabContent({
  config,
  onConfigChange,
  t,
}: CustomizeTabContentProps) {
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
          title: t('cover'),
          placeholder: t('cover_placeholder'),
          help: t('cover_help'),
        }}
      />

      {/* Theme Cards */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {t('theme')}
        </label>
        <ThemeCards
          themes={RSVP_THEMES}
          selectedTheme={config.theme}
          onSelect={(themeId) => {
            const preset = rsvpThemePresets[themeId];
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
          {t('typography')}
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
          {t('color_selection')}
        </label>
        <div className="space-y-2">
          <ColorPicker
            label={t('background_color')}
            value={config.backgroundColor || '#F6F2E9'}
            onChange={(color) => onConfigChange({ ...config, backgroundColor: color, theme: '' })}
          />
          <ColorPicker
            label={t('text_color')}
            value={config.textColor || '#2A2825'}
            onChange={(color) => onConfigChange({ ...config, textColor: color, theme: '' })}
          />
          <ColorPicker
            label={t('accent_color')}
            value={config.accentColor || '#E2D3B2'}
            onChange={(color) => onConfigChange({ ...config, accentColor: color, theme: '' })}
          />
        </div>
      </div>
    </div>
  );
}

type SecurityTabContentProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
};

function SecurityTabContent({ config, onConfigChange }: SecurityTabContentProps) {
  const isPasswordProtected = config.password !== null;

  return (
    <div className="px-5 py-6 space-y-6">
      {/* Guest Options Section */}
      <SettingsSection title="Que peuvent faire vos invités lors de leur réponse ?">
        <PanelCheckbox
          label="Autoriser l'ajout d'un conjoint / +1"
          checked={config.allowPlusOne}
          onChange={(checked) => onConfigChange({
            ...config,
            allowPlusOne: checked,
            ...(checked ? { individualResponse: false } : {}),
          })}
        />
        <PanelCheckbox
          label="Autoriser l'ajout d'enfants"
          checked={config.allowChildren}
          onChange={(checked) => onConfigChange({
            ...config,
            allowChildren: checked,
            ...(checked ? { individualResponse: false } : {}),
          })}
        />
        <div className="w-full h-px bg-[#E5DFD1]" />
        <PanelCheckbox
          label="Chaque invité répond individuellement"
          checked={config.individualResponse}
          onChange={(checked) => onConfigChange({
            ...config,
            individualResponse: checked,
            ...(checked ? { allowPlusOne: false, allowChildren: false } : {}),
          })}
        />
      </SettingsSection>

      {/* Security Section */}
      <SettingsSection title="Sécurité du formulaire RSVP">
        <PanelCheckbox
          label="Protéger le RSVP par un mot de passe"
          checked={isPasswordProtected}
          onChange={(checked) => {
            if (checked) {
              onConfigChange({ ...config, password: '' });
            } else {
              onConfigChange({ ...config, password: null });
            }
          }}
        />
        {isPasswordProtected && (
          <div className="pl-[22px]">
            <input
              type="text"
              value={config.password || ''}
              onChange={(e) => onConfigChange({ ...config, password: e.target.value })}
              placeholder="Mot de passe"
              className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm font-medium text-neutral-600 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 tracking-[-0.02em]"
            />
          </div>
        )}
      </SettingsSection>
    </div>
  );
}

type SettingsSectionProps = {
  title: string;
  children: React.ReactNode;
};

function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <div className="flex flex-col gap-[7px]">
      <div className="flex flex-col gap-3">
        <h4 className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
          {title}
        </h4>
        <div className="w-full h-px bg-[#E5DFD1]" />
      </div>
      <div className="flex flex-col gap-[5px]">
        {children}
      </div>
    </div>
  );
}

type PanelCheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function PanelCheckbox({ label, checked, onChange }: PanelCheckboxProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center gap-1 py-1 text-left"
    >
      <span
        className={`w-[18px] h-[18px] rounded flex items-center justify-center shrink-0 transition-colors ${
          checked
            ? 'bg-[#FFC2C3]'
            : 'bg-cream-50 border border-[#E5DFD1]'
        }`}
      >
        {checked && (
          <svg width="12" height="9" viewBox="0 0 12 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M1 4L4.5 7.5L11 1"
              stroke="#FF696C"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
        {label}
      </span>
    </button>
  );
}
