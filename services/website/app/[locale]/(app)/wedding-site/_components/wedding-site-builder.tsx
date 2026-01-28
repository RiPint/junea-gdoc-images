'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { WeddingSiteForm } from './wedding-site-form';
import { WeddingSitePreview } from './wedding-site-preview';
import { 
  useWeddingSite, 
  useCreateWeddingSite, 
  useUpdateWeddingSite, 
  type WeddingSiteTheme 
} from '@/hooks/use-wedding-site';
import type { WeddingSiteStructure } from '@junea/database';

const THEMES: { id: WeddingSiteTheme; name: string }[] = [
  { id: 'elegant', name: 'Élégant' },
  { id: 'dolce_vita', name: 'Dolce Vita' },
  { id: 'romantique', name: 'Romantique' },
  { id: 'boheme', name: 'Bohème' },
];

type FormSubmitData = {
  slug: string;
  structure: WeddingSiteStructure;
};

type DeviceMode = 'desktop' | 'mobile';

export function WeddingSiteBuilder() {
  const t = useTranslations('wedding_site');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [hasFormChanges, setHasFormChanges] = useState(false);
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);
  
  const { data: weddingSite, isLoading } = useWeddingSite();
  const { mutate: createSite, isPending: isCreating } = useCreateWeddingSite();
  const { mutate: updateSite, isPending: isUpdating } = useUpdateWeddingSite();

  const currentTheme = (weddingSite?.theme as WeddingSiteTheme) || 'elegant';
  const siteExists = !!weddingSite;
  const isSaving = isCreating || isUpdating;
  const isPrivate = weddingSite?.private ?? true;

  function handleThemeChange(theme: WeddingSiteTheme) {
    if (siteExists) {
      updateSite({ theme }, {
        onSuccess: () => setPreviewRefreshKey(k => k + 1),
      });
    }
  }

  function handleVisibilityChange(makePrivate: boolean) {
    if (siteExists) {
      updateSite({ private: makePrivate });
    }
  }

  function handleSubmit(formData: FormSubmitData) {
    if (siteExists) {
      updateSite({ 
        slug: formData.slug,
        siteStructure: formData.structure,
      }, {
        onSuccess: () => setPreviewRefreshKey(k => k + 1),
      });
    } else {
      if (!formData.slug.trim()) {
        alert('Please enter a URL slug');
        return;
      }
      createSite({
        slug: formData.slug,
        siteStructure: formData.structure,
      }, {
        onSuccess: () => setPreviewRefreshKey(k => k + 1),
      });
    }
  }

  // Use site ID as key to reset form when site loads
  const formKey = weddingSite?.id ?? 'new';

  return (
    <div className="flex flex-col flex-1 px-8 pt-6">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
              {t('title')}
            </h2>
            {isSaving && (
              <span className="text-xs text-neutral-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
                Sauvegarde...
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-900 tracking-[-0.02em] uppercase">
            {t('description')}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Device Mode Toggle */}
          <div className="flex items-center gap-1 bg-cream-100 rounded-lg p-1">
            <DeviceButton 
              icon="desktop_windows" 
              title="Desktop view" 
              active={deviceMode === 'desktop'}
              onClick={() => setDeviceMode('desktop')}
            />
            <DeviceButton 
              icon="phone_android" 
              title="Mobile view" 
              active={deviceMode === 'mobile'}
              onClick={() => setDeviceMode('mobile')}
            />
          </div>

          {/* Preview Button */}
          <button
            type="button"
            onClick={() => siteExists && weddingSite?.slug && window.open(`/wedding/${weddingSite.slug}`, '_blank')}
            disabled={!siteExists}
            className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
              siteExists
                ? 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]'
                : 'bg-[#F6F2E9] text-neutral-400 cursor-not-allowed'
            }`}
            title={!siteExists ? 'Créez votre site pour voir l\'aperçu' : 'Ouvrir l\'aperçu dans un nouvel onglet'}
          >
            {t('tabs.preview')}
          </button>

          {/* Save Button */}
          <SaveButton 
            siteExists={siteExists}
            isSaving={isSaving}
            isLoading={isLoading}
            hasChanges={hasFormChanges}
            formId="wedding-site-form"
            updatedAt={weddingSite?.updatedAt}
          />
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content - Preview left, Fixed sidebar right */}
      <div className="flex flex-1 gap-0 overflow-hidden">
        {/* Left: Preview */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full bg-cream-100 rounded-2xl overflow-hidden">
            <WeddingSitePreview 
              slug={weddingSite?.slug} 
              deviceMode={deviceMode} 
              refreshKey={previewRefreshKey}
            />
          </div>
        </div>

        {/* Right: Fixed Sidebar - matching RSVP customize panel */}
        <WeddingSiteSidebar
          formKey={formKey}
          weddingSite={weddingSite}
          siteExists={siteExists}
          currentTheme={currentTheme}
          isPrivate={isPrivate}
          onThemeChange={handleThemeChange}
          onVisibilityChange={handleVisibilityChange}
          onSubmit={handleSubmit}
          onChangeDetected={setHasFormChanges}
        />
      </div>
    </div>
  );
}

type WeddingSiteSidebarProps = {
  formKey: string;
  weddingSite: ReturnType<typeof useWeddingSite>['data'];
  siteExists: boolean;
  currentTheme: WeddingSiteTheme;
  isPrivate: boolean;
  onThemeChange: (theme: WeddingSiteTheme) => void;
  onVisibilityChange: (isPrivate: boolean) => void;
  onSubmit: (data: FormSubmitData) => void;
  onChangeDetected: (hasChanges: boolean) => void;
};

function WeddingSiteSidebar({
  formKey,
  weddingSite,
  siteExists,
  currentTheme,
  isPrivate,
  onThemeChange,
  onVisibilityChange,
  onSubmit,
  onChangeDetected,
}: WeddingSiteSidebarProps) {
  const t = useTranslations('rsvp.builder.panel');

  return (
    <div className="w-[314px] h-full bg-cream-50 border-l border-[#E5DFD1] flex flex-col">
      {/* Panel Header */}
      <div className="flex items-center px-5 py-3.5 border-b border-[#E5DFD1]">
        <span className="text-sm font-medium text-neutral-900">{t('title')}</span>
      </div>

      {/* Panel Content */}
      <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {/* Theme Select */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {t('theme')}
          </label>
          <div className="relative">
            <select
              value={currentTheme}
              onChange={(e) => onThemeChange(e.target.value as WeddingSiteTheme)}
              className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-400 font-medium appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-neutral-300"
            >
              {THEMES.map((theme) => (
                <option key={theme.id} value={theme.id}>{theme.name}</option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-neutral-400 pointer-events-none">
              keyboard_arrow_down
            </span>
          </div>
        </div>

        {/* Visibility Toggle */}
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            Visibilité
          </label>
          <VisibilitySwitch
            isPrivate={isPrivate}
            onChange={onVisibilityChange}
            disabled={!siteExists}
          />
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[#E5DFD1]" />

        {/* Form Sections */}
        <WeddingSiteForm 
          key={formKey}
          initialData={weddingSite}
          siteExists={siteExists}
          onSubmit={onSubmit}
          onChangeDetected={onChangeDetected}
        />
      </div>
    </div>
  );
}

type SaveButtonProps = {
  siteExists: boolean;
  isSaving: boolean;
  isLoading: boolean;
  hasChanges: boolean;
  formId: string;
  updatedAt?: Date | null;
};

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "à l'instant";
  if (diffMinutes < 60) return `il y a ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
  if (diffHours < 24) return `il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
  return `il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
}

function SaveButton({ siteExists, isSaving, isLoading, hasChanges, formId, updatedAt }: SaveButtonProps) {
  const isUpToDate = siteExists && !hasChanges;
  const buttonDisabled = isSaving || isLoading || isUpToDate;
  
  let buttonText: string;
  if (isSaving) {
    buttonText = 'Sauvegarde...';
  } else if (!siteExists) {
    buttonText = 'Créer';
  } else if (hasChanges) {
    buttonText = 'Sauvegarder';
  } else {
    const timeAgo = updatedAt ? formatRelativeTime(new Date(updatedAt)) : '';
    buttonText = `À jour${timeAgo ? ` (${timeAgo})` : ''}`;
  }

  return (
    <button
      type="submit"
      form={formId}
      disabled={buttonDisabled}
      className={`px-4 py-1 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] transition-colors ${
        isUpToDate
          ? 'bg-cream-100 text-neutral-500 cursor-default'
          : 'bg-neutral-800 text-cream-50 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed'
      }`}
      title={isUpToDate ? 'Aucune modification à sauvegarder' : hasChanges ? 'Sauvegarder les modifications' : 'Créer le site'}
    >
      {buttonText}
    </button>
  );
}

type DeviceButtonProps = {
  icon: string;
  title: string;
  active?: boolean;
  onClick?: () => void;
};

function DeviceButton({ icon, title, active, onClick }: DeviceButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-0.5 pt-0.5 rounded-[4px] ${active ? 'bg-cream-50' : ''}`}
      title={title}
    >
      <span className="material-symbols-outlined text-neutral-800">{icon}</span>
    </button>
  );
}

type VisibilitySwitchProps = {
  isPrivate: boolean;
  onChange: (isPrivate: boolean) => void;
  disabled?: boolean;
};

function VisibilitySwitch({ isPrivate, onChange, disabled }: VisibilitySwitchProps) {
  return (
    <div 
      className={`flex items-center rounded-full border border-neutral-300 p-[2px] ${disabled ? 'opacity-50' : ''}`}
      title={disabled ? 'Créez votre site pour modifier la visibilité' : isPrivate ? 'Site privé - cliquez pour rendre public' : 'Site public - cliquez pour rendre privé'}
    >
      <button
        type="button"
        onClick={() => !disabled && onChange(true)}
        disabled={disabled}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium leading-[150%] tracking-[-0.02em] transition-colors ${
          isPrivate
            ? 'bg-neutral-800 text-cream-50'
            : 'bg-transparent text-neutral-500 hover:text-neutral-700'
        } ${disabled ? 'cursor-not-allowed' : ''}`}
      >
        <span className="material-symbols-outlined text-[16px]">lock</span>
        Privé
      </button>
      <button
        type="button"
        onClick={() => !disabled && onChange(false)}
        disabled={disabled}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium leading-[150%] tracking-[-0.02em] transition-colors ${
          !isPrivate
            ? 'bg-neutral-800 text-cream-50'
            : 'bg-transparent text-neutral-500 hover:text-neutral-700'
        } ${disabled ? 'cursor-not-allowed' : ''}`}
      >
        <span className="material-symbols-outlined text-[16px]">public</span>
        Public
      </button>
    </div>
  );
}
