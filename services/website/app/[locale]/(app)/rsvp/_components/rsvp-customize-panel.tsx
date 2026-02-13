'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { ThemeCards, type ThemeCardConfig } from '@/components/theme-cards/theme-cards';
import { FontDropdown } from '@/components/font-dropdown/font-dropdown';
import { ColorPicker } from '@/components/color-picker/color-picker';
import { FormConfig } from './rsvp-types';

type RsvpCustomizePanelProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
};

type TabId = 'customize' | 'security';

const RSVP_THEMES: ThemeCardConfig[] = [
  {
    id: 'romantique',
    name: 'Source Serif Pro',
    titleFont: 'Source Serif Pro',
    bodyFont: 'Suisse Int\'l',
    colors: ['#695D23', '#ABB3C6', '#FFEAE1', '#EDC6E7', '#490013'],
  },
  {
    id: 'boheme',
    name: 'Source Serif Pro',
    titleFont: 'The Qualified',
    bodyFont: 'Montserrat',
    colors: ['#5D6623', '#D4DA93', '#F1F1D1', '#CA7783', '#8A3942'],
  },
  {
    id: 'dolce_vita',
    name: 'Tilt Warp',
    titleFont: 'Tilt Warp',
    bodyFont: 'Satoshi',
    colors: ['#8096C5', '#B2BCC6', '#F4F4E0', '#E55133', '#F8AF14'],
  },
  {
    id: 'elegant',
    name: 'Instrument Serif',
    titleFont: 'Instrument Serif',
    bodyFont: 'Poppins',
    colors: ['#F6F2E9', '#000000', '#E2D3B2'],
  },
];

const TITLE_FONTS = ['Instrument Serif', 'Source Serif Pro', 'Playfair Display', 'Cormorant Garamond'];

export function RsvpCustomizePanel({ config, onConfigChange }: RsvpCustomizePanelProps) {
  const t = useTranslations('rsvp.builder.panel');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<TabId>('customize');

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
      {/* Tabs Header */}
      <div className="relative">
        <div className="flex items-center justify-between px-5 py-3.5">
          <button
            type="button"
            onClick={() => setActiveTab('customize')}
            className={`flex items-center gap-1 text-sm font-medium transition-colors ${
              activeTab === 'customize' ? 'text-neutral-800' : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">palette</span>
            {t('title')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-1 text-sm font-medium transition-colors ${
              activeTab === 'security' ? 'text-neutral-800' : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">lock</span>
            {t('security_tab')}
          </button>
        </div>
        {/* Tab indicator line */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#E5DFD1]" />
        <div
          className={`absolute bottom-0 h-[2px] bg-[#FF696C] transition-all duration-200 ${
            activeTab === 'customize' ? 'left-0 w-[157px]' : 'left-[157px] w-[157px]'
          }`}
        />
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'customize' ? (
          <CustomizeTabContent
            config={config}
            onConfigChange={onConfigChange}
            fileInputRef={fileInputRef}
            onFileSelect={handleFileSelect}
            onUploadClick={handleUploadClick}
            onRemoveCover={handleRemoveCover}
            t={t}
          />
        ) : (
          <SecurityTabContent
            config={config}
            onConfigChange={onConfigChange}
          />
        )}
      </div>
    </div>
  );
}

type CustomizeTabContentProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUploadClick: () => void;
  onRemoveCover: () => void;
  t: ReturnType<typeof useTranslations>;
};

function CustomizeTabContent({
  config,
  onConfigChange,
  fileInputRef,
  onFileSelect,
  onUploadClick,
  onRemoveCover,
  t,
}: CustomizeTabContentProps) {
  return (
    <div className="px-5 py-4 space-y-5">
      {/* Cover Image Upload */}
      <CoverImageSection
        coverImage={config.coverImage}
        fileInputRef={fileInputRef}
        onFileSelect={onFileSelect}
        onUploadClick={onUploadClick}
        onRemoveCover={onRemoveCover}
        t={t}
      />

      {/* Cover Image Height & Position */}
      {config.coverImage && (
        <CoverImageControls
          height={config.coverImageHeight}
          position={config.coverImagePosition}
          onHeightChange={(h) => onConfigChange({ ...config, coverImageHeight: h })}
          onPositionChange={(p) => onConfigChange({ ...config, coverImagePosition: p })}
        />
      )}

      {/* Theme Cards */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {t('theme')}
        </label>
        <ThemeCards
          themes={RSVP_THEMES}
          selectedTheme={config.theme}
          onSelect={(themeId) => onConfigChange({ ...config, theme: themeId })}
        />
      </div>

      {/* Typography */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {t('typography')}
        </label>
        <FontDropdown
          value={config.titleFont || 'Instrument Serif'}
          onChange={(font) => onConfigChange({ ...config, titleFont: font })}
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
            onChange={(color) => onConfigChange({ ...config, backgroundColor: color })}
          />
          <ColorPicker
            label={t('text_color')}
            value={config.textColor || '#2A2825'}
            onChange={(color) => onConfigChange({ ...config, textColor: color })}
          />
        </div>
      </div>
    </div>
  );
}

type CoverImageSectionProps = {
  coverImage: string | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUploadClick: () => void;
  onRemoveCover: () => void;
  t: ReturnType<typeof useTranslations>;
};

function CoverImageSection({
  coverImage,
  fileInputRef,
  onFileSelect,
  onUploadClick,
  onRemoveCover,
  t,
}: CoverImageSectionProps) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
        {t('cover')}
      </label>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onFileSelect}
        className="hidden"
      />
      {coverImage ? (
        <div className="flex items-end gap-3">
          <div className="relative w-[145px] h-[79px] rounded-lg overflow-hidden border border-dashed border-[#E5DFD1] group">
            <div
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${coverImage})` }}
            />
            <button
              onClick={onRemoveCover}
              className="absolute top-1 right-1 p-0.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              title="Supprimer l'image"
            >
              <span className="material-symbols-outlined text-white text-[14px]">close</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onUploadClick}
            className="px-4 py-1 bg-[#FF696C] text-cream-50 text-xs font-normal rounded-full hover:bg-[#e85c5f] transition-colors"
          >
            Changer
          </button>
        </div>
      ) : (
        <div
          onClick={onUploadClick}
          className="w-[145px] h-[79px] border border-dashed border-[#E5DFD1] rounded-lg bg-cream-50 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-cream-100/50 transition-colors"
        >
          <span className="material-symbols-outlined text-lg text-neutral-500 rotate-180">
            publish
          </span>
          <p className="text-[10px] text-neutral-400 font-medium text-center px-2 leading-[150%]">
            {t('cover_placeholder')}
          </p>
        </div>
      )}

      {/* Helper Text */}
      <p className="text-[10px] text-neutral-400 leading-[150%] tracking-[-0.02em] pt-1">
        {t('cover_help')}
      </p>
    </div>
  );
}

type CoverImageControlsProps = {
  height: number;
  position: string;
  onHeightChange: (height: number) => void;
  onPositionChange: (position: string) => void;
};

function CoverImageControls({ height, position, onHeightChange, onPositionChange }: CoverImageControlsProps) {
  const positions = [
    { value: "top", icon: "vertical_align_top" },
    { value: "center", icon: "vertical_align_center" },
    { value: "bottom", icon: "vertical_align_bottom" },
  ];

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            Hauteur de l&apos;image
          </label>
          <span className="text-[10px] text-neutral-500">{height}px</span>
        </div>
        <input
          type="range"
          min={80}
          max={400}
          value={height}
          onChange={(e) => onHeightChange(Number(e.target.value))}
          className="w-full h-1.5 bg-[#E5DFD1] rounded-full appearance-none cursor-pointer accent-[#FF696C]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Position de l&apos;image
        </label>
        <div className="flex gap-1">
          {positions.map((pos) => (
            <button
              key={pos.value}
              type="button"
              onClick={() => onPositionChange(pos.value)}
              className={`flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                position === pos.value
                  ? "bg-[#FFC2C3] text-neutral-900"
                  : "bg-cream-50 border border-[#E5DFD1] text-neutral-600 hover:bg-cream-100"
              }`}
              title={pos.value === "top" ? "Haut" : pos.value === "center" ? "Centre" : "Bas"}
            >
              <span className="material-symbols-outlined text-[16px]">{pos.icon}</span>
            </button>
          ))}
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
          onChange={(checked) => onConfigChange({ ...config, allowPlusOne: checked })}
        />
        <PanelCheckbox
          label="Autoriser l'ajout d'enfants"
          checked={config.allowChildren}
          onChange={(checked) => onConfigChange({ ...config, allowChildren: checked })}
        />
        <div className="w-full h-px bg-[#E5DFD1]" />
        <PanelCheckbox
          label="Chaque invité répond individuellement"
          checked={config.individualResponse}
          onChange={(checked) => onConfigChange({ ...config, individualResponse: checked })}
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
