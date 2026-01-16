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

export function WeddingSiteBuilder() {
  const t = useTranslations('wedding_site');
  const [activeTab, setActiveTab] = useState<Tab>('customize');
  const [isPreviewEnabled, setIsPreviewEnabled] = useState(true);
  
  const { data: weddingSite, isLoading } = useWeddingSite();
  const { mutate: createSite, isPending: isCreating } = useCreateWeddingSite();
  const { mutate: updateSite, isPending: isUpdating } = useUpdateWeddingSite();

  const currentTheme = (weddingSite?.theme as WeddingSiteTheme) || 'elegant';
  const siteExists = !!weddingSite;
  const isSaving = isCreating || isUpdating;

  function handleThemeChange(theme: WeddingSiteTheme) {
    if (siteExists) {
      updateSite({ theme });
    }
  }

  function handleSubmit(formData: FormSubmitData) {
    if (siteExists) {
      updateSite({ 
        slug: formData.slug,
        siteStructure: formData.structure,
      });
    } else {
      if (!formData.slug.trim()) {
        alert('Please enter a URL slug');
        return;
      }
      createSite({
        slug: formData.slug,
        siteStructure: formData.structure,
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
        isPreviewEnabled={isPreviewEnabled}
        onPreviewToggle={setIsPreviewEnabled}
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
            isSaving={isSaving}
            isLoading={isLoading}
            isPreviewEnabled={isPreviewEnabled}
          />
        </div>
        
        {/* Right: Device buttons + Preview */}
        {isPreviewEnabled && (
          <div className="flex-1 flex flex-col">
            {/* Top row: Device buttons centered, Submit button on right */}
            <PreviewHeader 
              siteExists={siteExists}
              isSaving={isSaving}
              isLoading={isLoading}
              formId="wedding-site-form"
            />

            {/* Preview panel */}
            <div className="flex-1 bg-cream-100 rounded-[12px] overflow-hidden mt-[3px]">
              <WeddingSitePreview slug={weddingSite?.slug} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type PreviewHeaderProps = {
  siteExists: boolean;
  isSaving: boolean;
  isLoading: boolean;
  formId: string;
};

function PreviewHeader({ siteExists, isSaving, isLoading, formId }: PreviewHeaderProps) {
  return (
    <div className="relative flex items-center py-[2px]">
      {/* Device toggle buttons - centered */}
      <div className="flex-1 flex justify-center items-center gap-8">
        <DeviceButton icon="desktop_windows" title="Desktop view" />
        <DeviceButton icon="phone_android" title="Mobile view" />
      </div>
      
      {/* Submit button - absolute right */}
      <button
        type="submit"
        form={formId}
        disabled={isSaving || isLoading}
        className="absolute right-0 px-4 py-1 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] bg-neutral-800 text-cream-50 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title={siteExists ? 'Save changes' : 'Create site'}
      >
        {isSaving ? 'Saving...' : siteExists ? 'Save' : 'Create'}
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
  isPreviewEnabled: boolean;
  onPreviewToggle: (enabled: boolean) => void;
  currentTheme: WeddingSiteTheme;
  onThemeChange: (theme: WeddingSiteTheme) => void;
  siteExists: boolean;
  siteSlug?: string;
  t: ReturnType<typeof useTranslations<'wedding_site'>>;
};

function BuilderHeader({
  activeTab,
  onTabChange,
  isPreviewEnabled,
  onPreviewToggle,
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

        <ToggleSwitch
          enabled={isPreviewEnabled}
          onToggle={onPreviewToggle}
        />

        <button
          type="button"
          className="p-1 rounded-[8px] hover:bg-cream-100"
          title="Publish"
        >
          <span className="material-symbols-outlined text-neutral-800">publish</span>
        </button>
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

type ToggleSwitchProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
};

function ToggleSwitch({ enabled, onToggle }: ToggleSwitchProps) {
  return (
    <button
      onClick={() => onToggle(!enabled)}
      className={`relative w-[36px] h-[20px] rounded-full border transition-colors ${
        enabled
          ? 'bg-neutral-800 border-neutral-800'
          : 'bg-cream-50 border-neutral-800'
      }`}
      title={enabled ? 'Hide preview' : 'Show preview'}
    >
      <span
        className={`absolute top-[2px] w-[16px] h-[16px] rounded-full transition-all ${
          enabled
            ? 'right-[2px] bg-cream-50'
            : 'left-[2px] bg-neutral-800'
        }`}
      />
    </button>
  );
}
