'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { WeddingSiteForm } from './wedding-site-form';
import { WeddingSitePreview } from './wedding-site-preview';
import { ThemeCards } from './theme-cards';
import { AddSectionDropdown } from './add-section-dropdown';
import { 
  useWeddingSite, 
  useCreateWeddingSite, 
  useUpdateWeddingSite, 
  type WeddingSiteTheme 
} from '@/hooks/use-wedding-site';
import type { WeddingSiteStructure } from '@junea/database';

type FormSubmitData = {
  slug: string;
  structure: WeddingSiteStructure;
};

type DeviceMode = 'desktop' | 'mobile';
type SidebarTab = 'customize' | 'security';

const SECTION_LABELS: Record<string, string> = {
  header: 'En-tête',
  programme: 'Programme',
  locations: 'Lieux & Accès',
  gift: 'Cadeau',
  themeSection: 'Thèmes',
  accommodation: 'Hébergements',
  faq: 'FAQ',
  footer: 'Pied de page',
};

export function WeddingSiteBuilder() {
  const t = useTranslations('wedding_site');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [hasFormChanges, setHasFormChanges] = useState(false);
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState<SidebarTab>('customize');
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  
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

  // Callback for when the iframe reports a section hover
  const handleSectionHover = useCallback((sectionId: string | null) => {
    setHoveredSection(sectionId);
  }, []);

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
          <p className="text-xs text-neutral-900 tracking-[-0.02em]">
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

          {/* Publish Button */}
          <button
            type="button"
            onClick={() => siteExists && handleVisibilityChange(!isPrivate)}
            disabled={!siteExists}
            className={`px-4 py-1 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] transition-colors ${
              !siteExists
                ? 'bg-cream-100 text-neutral-400 cursor-not-allowed'
                : 'bg-[#FFDC8E] text-neutral-900 hover:bg-[#FFD470]'
            }`}
            title={isPrivate ? 'Publier le site' : 'Site déjà publié'}
          >
            Publier
          </button>

          {/* Export Button */}
          <button
            type="button"
            className="p-1.5 rounded-lg hover:bg-cream-100 transition-colors"
            title="Exporter"
          >
            <span className="material-symbols-outlined text-neutral-800">publish</span>
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content - Preview left, Fixed sidebar right */}
      <div className="flex flex-1 gap-0 overflow-hidden -mx-8">
        {/* Left: Preview with section highlighting inside iframe */}
        <div className="flex-1 overflow-hidden relative">
          {/* Section label badge - shows when a section is hovered in the iframe */}
          {hoveredSection && SECTION_LABELS[hoveredSection] && (
            <div className="absolute top-2 right-[330px] z-10 px-3 py-1 bg-[#FF696C] text-white text-xs font-medium rounded">
              Section : {SECTION_LABELS[hoveredSection]}
            </div>
          )}
          
          <div className="h-full bg-cream-100 overflow-hidden">
            <WeddingSitePreview 
              slug={weddingSite?.slug} 
              deviceMode={deviceMode} 
              refreshKey={previewRefreshKey}
              onSectionHover={handleSectionHover}
              hoveredSection={hoveredSection}
            />
          </div>

          {/* Add Section Button */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10" style={{ marginLeft: '-157px' }}>
            <AddSectionDropdown onAddSection={handleAddSection} />
          </div>
        </div>

        {/* Right: Fixed Sidebar with tabs */}
        <WeddingSiteSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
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

/**
 * Handles adding a new section to the wedding site.
 * 
 * IMPLEMENTATION GUIDE:
 * To implement the backend for this feature:
 * 
 * 1. Create an API endpoint: POST /api/wedding-site/sections
 *    - Request body: { sectionType: string, position?: number }
 *    - Response: { success: boolean, section: WeddingSiteSection }
 * 
 * 2. Update the wedding site schema to support dynamic sections:
 *    - Add a 'sections' array field to site_structure
 *    - Each section should have: id, type, enabled, position, config
 * 
 * 3. Server action (app/actions/wedding-site.ts):
 *    export async function addWeddingSiteSection(sectionType: string, position?: number) {
 *      const session = await auth();
 *      if (!session?.user) throw new Error('Unauthorized');
 *      
 *      const wedding = await findWeddingByUserId(db, session.user.id);
 *      const site = await findWeddingSiteByWeddingId(db, wedding.id);
 *      
 *      const newSection = {
 *        id: generateId(),
 *        type: sectionType,
 *        enabled: true,
 *        position: position ?? site.sections.length,
 *        config: getDefaultSectionConfig(sectionType),
 *      };
 *      
 *      await updateWeddingSite(db, site.id, {
 *        siteStructure: {
 *          ...site.siteStructure,
 *          sections: [...site.sections, newSection],
 *        },
 *      });
 *      
 *      return newSection;
 *    }
 * 
 * 4. Available section types:
 *    - 'header' - Site header with cover image
 *    - 'programme' - Wedding day timeline
 *    - 'locations' - Ceremony & reception locations
 *    - 'gift' - Gift registry / cagnotte section
 *    - 'theme' - Wedding theme & dress code
 *    - 'accommodation' - Nearby hotels & lodging
 *    - 'faq' - Frequently asked questions
 */
function handleAddSection(sectionType: string) {
  console.log('Add section:', sectionType);
  // TODO: Implement backend call to add section
  // Example:
  // await fetch('/api/wedding-site/sections', {
  //   method: 'POST',
  //   body: JSON.stringify({ sectionType }),
  // });
}

type WeddingSiteSidebarProps = {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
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
  activeTab,
  onTabChange,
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
  return (
    <div className="w-[314px] h-full bg-cream-50 flex flex-col">
      {/* Panel Tabs */}
      <div className="flex items-center px-5 py-3.5 border-b border-[#E5DFD1] relative">
        <button
          type="button"
          onClick={() => onTabChange('customize')}
          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
            activeTab === 'customize' ? 'text-neutral-900' : 'text-neutral-500'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">edit</span>
          Personnaliser
        </button>
        <button
          type="button"
          onClick={() => onTabChange('security')}
          className={`flex items-center gap-1.5 text-sm font-medium ml-6 transition-colors ${
            activeTab === 'security' ? 'text-neutral-900' : 'text-neutral-500'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">group</span>
          Sécurité & accès
        </button>
        
        {/* Active tab indicator */}
        <div 
          className={`absolute bottom-0 h-0.5 bg-[#FF696C] transition-all ${
            activeTab === 'customize' ? 'left-5 w-[100px]' : 'left-[125px] w-[115px]'
          }`}
        />
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'customize' ? (
          <CustomizePanel
            formKey={formKey}
            weddingSite={weddingSite}
            siteExists={siteExists}
            currentTheme={currentTheme}
            onThemeChange={onThemeChange}
            onSubmit={onSubmit}
            onChangeDetected={onChangeDetected}
          />
        ) : (
          <SecurityPanel
            siteExists={siteExists}
            isPrivate={isPrivate}
            onVisibilityChange={onVisibilityChange}
          />
        )}
      </div>
    </div>
  );
}

type CustomizePanelProps = {
  formKey: string;
  weddingSite: ReturnType<typeof useWeddingSite>['data'];
  siteExists: boolean;
  currentTheme: WeddingSiteTheme;
  onThemeChange: (theme: WeddingSiteTheme) => void;
  onSubmit: (data: FormSubmitData) => void;
  onChangeDetected: (hasChanges: boolean) => void;
};

function CustomizePanel({
  formKey,
  weddingSite,
  siteExists,
  currentTheme,
  onThemeChange,
  onSubmit,
  onChangeDetected,
}: CustomizePanelProps) {
  const [titleFont, setTitleFont] = useState('Instrument Serif');
  const [textFont, setTextFont] = useState('Roboto');
  const [backgroundColor, setBackgroundColor] = useState('#FAF4E7');
  const [textColor, setTextColor] = useState('#2A2825');

  return (
    <div className="px-5 py-4 space-y-4">
      {/* Theme Cards */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Thème
        </label>
        <ThemeCards 
          selectedTheme={currentTheme} 
          onSelect={onThemeChange} 
        />
      </div>

      {/* Title Font */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Titre
        </label>
        <FontDropdown 
          value={titleFont} 
          onChange={setTitleFont}
          fonts={['Instrument Serif', 'Source Serif Pro', 'Playfair Display', 'Cormorant Garamond']}
        />
      </div>

      {/* Text Font */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Texte
        </label>
        <FontDropdown 
          value={textFont} 
          onChange={setTextFont}
          fonts={['Roboto', 'Montserrat', 'Poppins', 'Inter']}
        />
      </div>

      {/* Color Selection */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Selection couleurs
        </label>
        <div className="space-y-2">
          <ColorPicker 
            label="Couleur de fond" 
            value={backgroundColor} 
            onChange={setBackgroundColor} 
          />
          <ColorPicker 
            label="Couleur du texte" 
            value={textColor} 
            onChange={setTextColor} 
          />
        </div>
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
  );
}

type SecurityPanelProps = {
  siteExists: boolean;
  isPrivate: boolean;
  onVisibilityChange: (isPrivate: boolean) => void;
};

function SecurityPanel({ siteExists, isPrivate, onVisibilityChange }: SecurityPanelProps) {
  return (
    <div className="px-5 py-4 space-y-4">
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-neutral-900">Visibilité du site</h3>
        <p className="text-xs text-neutral-500">
          Contrôlez qui peut accéder à votre site de mariage.
        </p>
        
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => siteExists && onVisibilityChange(true)}
            disabled={!siteExists}
            className={`w-full p-3 rounded-xl border transition-colors text-left ${
              isPrivate
                ? 'border-neutral-800 bg-neutral-800/5'
                : 'border-[#E5DFD1] hover:border-neutral-400'
            } ${!siteExists ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">lock</span>
              <span className="text-sm font-medium">Privé</span>
            </div>
            <p className="text-xs text-neutral-500 mt-1 ml-7">
              Seules les personnes avec le lien peuvent accéder au site.
            </p>
          </button>

          <button
            type="button"
            onClick={() => siteExists && onVisibilityChange(false)}
            disabled={!siteExists}
            className={`w-full p-3 rounded-xl border transition-colors text-left ${
              !isPrivate
                ? 'border-neutral-800 bg-neutral-800/5'
                : 'border-[#E5DFD1] hover:border-neutral-400'
            } ${!siteExists ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">public</span>
              <span className="text-sm font-medium">Public</span>
            </div>
            <p className="text-xs text-neutral-500 mt-1 ml-7">
              Tout le monde peut trouver et voir votre site.
            </p>
          </button>
        </div>
      </div>

      {!siteExists && (
        <div className="p-3 bg-cream-100 rounded-xl">
          <p className="text-xs text-neutral-500">
            Créez d&apos;abord votre site pour modifier les paramètres de sécurité.
          </p>
        </div>
      )}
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
      className={`px-0.5 pt-0.5 rounded-[4px] ${active ? 'bg-cream-50' : ''}`}
      title={title}
    >
      <span className="material-symbols-outlined text-neutral-800">{icon}</span>
    </button>
  );
}

type FontDropdownProps = {
  value: string;
  onChange: (value: string) => void;
  fonts: string[];
};

function FontDropdown({ value, onChange, fonts }: FontDropdownProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-500 font-medium appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-neutral-300"
      >
        {fonts.map((font) => (
          <option key={font} value={font}>{font}</option>
        ))}
      </select>
      <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-neutral-400 pointer-events-none">
        keyboard_arrow_down
      </span>
    </div>
  );
}

type ColorPickerProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[19px] h-[19px] rounded border border-[#E5DFD1] cursor-pointer"
      />
      <span className="text-sm text-neutral-500 flex-1">{label}</span>
    </div>
  );
}
