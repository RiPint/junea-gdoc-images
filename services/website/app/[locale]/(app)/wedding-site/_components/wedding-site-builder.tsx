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

type Tab = 'customize' | 'preview';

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
  const [activeTab, setActiveTab] = useState<Tab>('customize');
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
      // Visibility change doesn't affect content - no preview refresh needed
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

  // Button row height: icon 24px + padding 2px*2 = 28px
  // Gap between buttons and preview: 3px
  // Total offset for form to align with preview: 28 + 3 = 31px
  const formTopOffset = 31;

  // Use site ID as key to reset form when site loads
  const formKey = weddingSite?.id ?? 'new';

  return (
    <div className="flex flex-col flex-1 p-8 pt-6">
      <BuilderHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isPrivate={isPrivate}
        onVisibilityChange={handleVisibilityChange}
        currentTheme={currentTheme}
        onThemeChange={handleThemeChange}
        siteExists={siteExists}
        siteSlug={weddingSite?.slug}
        t={t}
      />

      {/* Horizontal divider line */}
      <div className="w-full h-px bg-[#E5DFD1] mt-5 mb-[3px]" />
      
      {/* Content area: Form left, Preview right */}
      <div className="flex-1 flex gap-6">
        {/* Left: Form - top aligned with preview panel (not with buttons) */}
        <div className="w-[346px] shrink-0" style={{ paddingTop: `${formTopOffset}px` }}>
          <WeddingSiteForm 
            key={formKey}
            initialData={weddingSite}
            siteExists={siteExists}
            onSubmit={handleSubmit}
            onChangeDetected={setHasFormChanges}
          />
        </div>
        
        {/* Right: Device buttons + Preview */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top row: URL left, Device buttons centered, Submit button on right */}
          <PreviewHeader 
            siteExists={siteExists}
            isSaving={isSaving}
            isLoading={isLoading}
            formId="wedding-site-form"
            deviceMode={deviceMode}
            onDeviceModeChange={setDeviceMode}
            siteSlug={weddingSite?.slug}
            hasChanges={hasFormChanges}
            updatedAt={weddingSite?.updatedAt}
          />

          {/* Preview panel */}
          <div className="flex-1 min-h-0 bg-cream-100 rounded-[12px] overflow-hidden mt-[3px]">
            <WeddingSitePreview 
              slug={weddingSite?.slug} 
              deviceMode={deviceMode} 
              refreshKey={previewRefreshKey}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

type PreviewHeaderProps = {
  siteExists: boolean;
  isSaving: boolean;
  isLoading: boolean;
  formId: string;
  deviceMode: DeviceMode;
  onDeviceModeChange: (mode: DeviceMode) => void;
  siteSlug?: string;
  hasChanges: boolean;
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

function PreviewHeader({ siteExists, isSaving, isLoading, formId, deviceMode, onDeviceModeChange, siteSlug, hasChanges, updatedAt }: PreviewHeaderProps) {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const fullUrl = siteSlug ? `${baseUrl}/wedding/${siteSlug}` : null;

  // Determine button state and text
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
    <div className="relative flex items-center py-[2px]">
      {/* URL display - absolute left */}
      <div className="absolute left-0 flex items-center">
        {fullUrl ? (
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12px] text-neutral-500 hover:text-neutral-700 transition-colors truncate max-w-[300px]"
            title={fullUrl}
          >
            {fullUrl}
          </a>
        ) : (
          <span className="text-[12px] text-neutral-400 italic">
            URL will appear after creation
          </span>
        )}
      </div>

      {/* Device toggle buttons - centered */}
      <div className="flex-1 flex justify-center items-center gap-8">
        <DeviceButton 
          icon="desktop_windows" 
          title="Desktop view" 
          active={deviceMode === 'desktop'}
          onClick={() => onDeviceModeChange('desktop')}
        />
        <DeviceButton 
          icon="phone_android" 
          title="Mobile view" 
          active={deviceMode === 'mobile'}
          onClick={() => onDeviceModeChange('mobile')}
        />
      </div>
      
      {/* Submit button - absolute right */}
      <button
        type="submit"
        form={formId}
        disabled={buttonDisabled}
        className={`absolute right-0 px-4 py-1 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] transition-colors ${
          isUpToDate
            ? 'bg-cream-100 text-neutral-500 cursor-default'
            : 'bg-neutral-800 text-cream-50 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed'
        }`}
        title={isUpToDate ? 'Aucune modification à sauvegarder' : hasChanges ? 'Sauvegarder les modifications' : 'Créer le site'}
      >
        {buttonText}
      </button>
    </div>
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
      className={`p-[2px] rounded-[4px] ${active ? 'bg-cream-50' : ''}`}
      title={title}
    >
      <span className="material-symbols-outlined text-neutral-800">{icon}</span>
    </button>
  );
}

type BuilderHeaderProps = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  isPrivate: boolean;
  onVisibilityChange: (isPrivate: boolean) => void;
  currentTheme: WeddingSiteTheme;
  onThemeChange: (theme: WeddingSiteTheme) => void;
  siteExists: boolean;
  siteSlug?: string;
  t: ReturnType<typeof useTranslations<'wedding_site'>>;
};

function BuilderHeader({
  activeTab,
  onTabChange,
  isPrivate,
  onVisibilityChange,
  currentTheme,
  onThemeChange,
  siteExists,
  siteSlug,
  t,
}: BuilderHeaderProps) {
  function handlePreviewClick() {
    if (siteExists && siteSlug) {
      window.open(`/wedding/${siteSlug}`, '_blank');
    }
  }

  return (
    <div className="flex items-end justify-between">
      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-800">
          {t('title')}
        </h2>
        <p className="text-[12px] leading-[150%] tracking-[-0.02em] text-black">
          {t('description')}
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-3">
          <TabButton
            active={activeTab === 'customize'}
            onClick={() => onTabChange('customize')}
          >
            {t('tabs.customize')}
          </TabButton>
          <TabButton
            active={false}
            onClick={handlePreviewClick}
            disabled={!siteExists}
            title={!siteExists ? 'Create a site first to preview' : 'Open preview in new tab'}
          >
            {t('tabs.preview')}
          </TabButton>
        </div>

        <ThemeDropdown
          currentTheme={currentTheme}
          onThemeChange={onThemeChange}
        />

        <VisibilitySwitch
          isPrivate={isPrivate}
          onChange={onVisibilityChange}
          disabled={!siteExists}
        />
      </div>
    </div>
  );
}

type ThemeDropdownProps = {
  currentTheme: WeddingSiteTheme;
  onThemeChange: (theme: WeddingSiteTheme) => void;
};

function ThemeDropdown({ currentTheme, onThemeChange }: ThemeDropdownProps) {
  const currentThemeName = THEMES.find(t => t.id === currentTheme)?.name || 'Élégant';

  return (
    <div className="relative">
      <select
        value={currentTheme}
        onChange={(e) => onThemeChange(e.target.value as WeddingSiteTheme)}
        className="appearance-none px-3 py-1 pr-8 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] bg-cream-100 text-neutral-800 border border-[#E5DFD1] cursor-pointer focus:outline-none focus:border-neutral-400"
        title="Select theme"
      >
        {THEMES.map((theme) => (
          <option key={theme.id} value={theme.id}>
            {theme.name}
          </option>
        ))}
      </select>
      <span className="material-symbols-outlined absolute right-1 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none text-[18px]">
        expand_more
      </span>
    </div>
  );
}

type TabButtonProps = {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  children: React.ReactNode;
};

function TabButton({ active, onClick, disabled, title, children }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`px-2 py-0.5 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] transition-colors ${
        disabled
          ? 'bg-cream-100 text-neutral-400 cursor-not-allowed'
          : active
            ? 'bg-[#EBE6DB] text-neutral-800'
            : 'bg-cream-100 text-neutral-800 hover:bg-[#EBE6DB]'
      }`}
    >
      {children}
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
