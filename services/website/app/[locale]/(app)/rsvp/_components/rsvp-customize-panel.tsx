'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { FormConfig } from './rsvp-types';

type RsvpCustomizePanelProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
};

type TabId = 'customize' | 'guests';

export function RsvpCustomizePanel({ config, onConfigChange }: RsvpCustomizePanelProps) {
  const t = useTranslations('rsvp.builder.panel');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<TabId>('guests');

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
            Personnaliser
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guests')}
            className={`flex items-center gap-1 text-sm font-medium transition-colors ${
              activeTab === 'guests' ? 'text-neutral-800' : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">group</span>
            Réponses & invités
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
          <GuestsTabContent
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
    <div className="px-4 py-4 space-y-6">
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
          onChange={onFileSelect}
          className="hidden"
        />
        {config.coverImage ? (
          <div className="relative w-full h-[149px] rounded-xl overflow-hidden group">
            <div
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${config.coverImage})` }}
            />
            <button
              onClick={onRemoveCover}
              className="absolute top-2 right-2 px-1.5 pt-1.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              title="Supprimer l'image"
            >
              <span className="material-symbols-outlined text-white text-[16px]">close</span>
            </button>
          </div>
        ) : (
          <div
            onClick={onUploadClick}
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
  );
}

type GuestsTabContentProps = {
  config: FormConfig;
  onConfigChange: (config: FormConfig) => void;
};

function GuestsTabContent({ config, onConfigChange }: GuestsTabContentProps) {
  return (
    <div className="px-5 py-6 space-y-6">
      {/* Guest Options Section */}
      <SettingsSection title="Options invités">
        <CheckboxOption
          label="L'ajout d'un conjoint / +1"
          checked={config.allowPlusOne}
          onChange={(checked) => onConfigChange({ ...config, allowPlusOne: checked })}
        />
        <CheckboxOption
          label="L'ajout d'enfants"
          checked={config.allowChildren}
          onChange={(checked) => onConfigChange({ ...config, allowChildren: checked })}
        />
      </SettingsSection>

      {/* Helper Text */}
      <p className="text-xs text-neutral-400 leading-[150%] tracking-[-0.02em]">
        Si vous avez déjà ajouté vos invités dans Junea, leurs réponses seront automatiquement associées
      </p>
    </div>
  );
}

type SettingsSectionProps = {
  title: string;
  children: React.ReactNode;
};

function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <div className="space-y-2">
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
          {title}
        </h4>
        <div className="w-full h-px bg-[#E5DFD1]" />
      </div>
      <div className="space-y-0">
        {children}
      </div>
    </div>
  );
}

type RadioOptionProps = {
  label: string;
  sublabel?: string;
  selected: boolean;
  onChange: () => void;
};

function RadioOption({ label, sublabel, selected, onChange }: RadioOptionProps) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="w-full flex items-center gap-1 py-1 text-left"
    >
      <span
        className={`material-symbols-outlined text-[18px] ${
          selected ? 'text-[#F5B261]' : 'text-[#F5B261]'
        }`}
      >
        {selected ? 'radio_button_checked' : 'radio_button_unchecked'}
      </span>
      <span className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
        {label}
      </span>
      {sublabel && (
        <span className="text-sm font-medium text-neutral-400 leading-[150%] tracking-[-0.02em]">
          {sublabel}
        </span>
      )}
    </button>
  );
}

type CheckboxOptionProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function CheckboxOption({ label, checked, onChange }: CheckboxOptionProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center gap-1 py-1 text-left"
    >
      <span
        className={`material-symbols-outlined text-[18px] ${
          checked ? 'text-[#F5B261]' : 'text-[#F5B261]'
        }`}
      >
        {checked ? 'check_box' : 'check_box_outline_blank'}
      </span>
      <span className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
        {label}
      </span>
    </button>
  );
}
