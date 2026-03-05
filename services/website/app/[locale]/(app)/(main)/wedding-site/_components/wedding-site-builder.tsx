'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { WeddingSiteForm } from './wedding-site-form';
import { WeddingSitePreview } from './wedding-site-preview';
import { ThemeCards } from './theme-cards';
import { AddSectionDropdown } from './add-section-dropdown';
import { FontDropdown } from '@/components/font-dropdown/font-dropdown';
import { ColorPicker } from '@/components/color-picker/color-picker';
import { BuilderLayout } from '@/components/builder/builder-layout';
import { BuilderSidebar, type BuilderSidebarTab } from '@/components/builder/builder-sidebar';
import { DeviceToggle } from '@/components/builder/device-toggle';
import {
  useWeddingSite,
  useUpdateWeddingSite,
  type WeddingSiteTheme
} from '@/hooks/use-wedding-site';
import { useWedding } from '@/hooks/use-wedding';
import { weddingSiteThemePresets } from '@/lib/wedding-site-themes';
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
  const { data: wedding, isLoading: isWeddingLoading } = useWedding();
  const { mutate: updateSite, isPending: isUpdating } = useUpdateWeddingSite();

  if (isLoading || isWeddingLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="material-symbols-outlined text-neutral-400 animate-spin">sync</span>
      </div>
    );
  }

  const currentTheme = (weddingSite?.theme as WeddingSiteTheme) || 'elegant';
  const siteExists = !!weddingSite;
  const isSaving = isUpdating;

  function handleThemeChange(theme: WeddingSiteTheme) {
    if (siteExists) {
      const preset = weddingSiteThemePresets[theme];
      updateSite({
        theme,
        titleFont: preset.font,
        backgroundColor: preset.backgroundColor,
        textColor: preset.textColor,
        accentColor: preset.accentColor,
      }, {
        onSuccess: () => setPreviewRefreshKey(k => k + 1),
      });
    }
  }

  function handleSecurityUpdate(data: { private?: boolean; password?: string | null }) {
    if (siteExists) {
      updateSite(data);
    }
  }

  function handleSubmit(formData: FormSubmitData) {
    if (!formData.slug.trim()) return;

    updateSite({
      slug: formData.slug,
      siteStructure: formData.structure,
    }, {
      onSuccess: () => setPreviewRefreshKey(k => k + 1),
    });
  }

  // Callback for when the iframe reports a section hover
  const handleSectionHover = useCallback((sectionId: string | null) => {
    setHoveredSection(sectionId);
  }, []);

  const handleFieldUpdate = useCallback((sectionId: string, fieldPath: string, value: string) => {
    if (!siteExists || !weddingSite?.siteStructure) return;

    const currentStructure = weddingSite.siteStructure as WeddingSiteStructure;

    // Deep clone the structure to avoid mutations
    const updatedStructure = JSON.parse(JSON.stringify(currentStructure)) as WeddingSiteStructure;

    const sectionKey = sectionId as keyof WeddingSiteStructure;
    if (!updatedStructure[sectionKey]) return;

    // Handle nested field paths (e.g., "events.0.title" or "locations.ceremony.address")
    const pathParts = fieldPath.split('.');

    if (pathParts.length === 1) {
      // Simple field path (e.g., "title" in header section)
      (updatedStructure[sectionKey] as Record<string, unknown>)[fieldPath] = value;
    } else {
      // Nested field path - traverse and update
          let current: any = updatedStructure[sectionKey];

      for (let i = 0; i < pathParts.length - 1; i++) {
        const key = pathParts[i];
        // Handle array indices (numeric keys)
        const index = parseInt(key, 10);
        if (!isNaN(index) && Array.isArray(current)) {
          current = current[index];
        } else if (current && typeof current === 'object') {
          current = current[key];
        } else {
          console.error('Invalid path:', fieldPath);
          return;
        }
      }

      if (current && typeof current === 'object') {
        current[pathParts[pathParts.length - 1]] = value;
      }
    }

    // Save the update
    updateSite({
      siteStructure: updatedStructure,
    }, {
      onSuccess: () => {
        // Refresh preview after successful update
        setPreviewRefreshKey(k => k + 1);
      },
    });
  }, [siteExists, weddingSite, updateSite]);

  // Use site ID as key to reset form when site loads
  const formKey = weddingSite?.id ?? 'new';

  const sidebarTabs: BuilderSidebarTab[] = [
    {
      id: 'customize',
      label: 'Personnaliser',
      icon: 'edit',
      content: (
        <CustomizePanel
          formKey={formKey}
          weddingSite={weddingSite}
          siteExists={siteExists}
          currentTheme={currentTheme}
          coupleName={wedding?.name}
          onThemeChange={handleThemeChange}
          onSubmit={handleSubmit}
          onChangeDetected={setHasFormChanges}
          onPreviewRefresh={() => setPreviewRefreshKey(k => k + 1)}
        />
      ),
    },
    {
      id: 'security',
      label: 'Sécurité & accès',
      icon: 'lock',
      content: (
        <SecurityPanel
          weddingSite={weddingSite}
          siteExists={siteExists}
          onSecurityUpdate={handleSecurityUpdate}
          isSaving={isSaving}
        />
      ),
    },
  ];

  return (
    <BuilderLayout
      title={t('title')}
      subtitle={t('description')}
      isSaving={isSaving}
      savingLabel="Sauvegarde..."
      mainClassName="-mx-8"
      controls={
        <>
          <DeviceToggle
            mode={deviceMode}
            onModeChange={setDeviceMode}
            desktopTitle="Desktop view"
            mobileTitle="Mobile view"
          />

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
            onClick={() => siteExists && weddingSite?.private && handleSecurityUpdate({ private: false })}
            disabled={!siteExists || !weddingSite?.private}
            className={`px-4 py-1 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] transition-colors ${
              !siteExists || !weddingSite?.private
                ? 'bg-cream-100 text-neutral-400 cursor-not-allowed'
                : 'bg-[#FFDC8E] text-neutral-900 hover:bg-[#FFD470]'
            }`}
            title={weddingSite?.private ? 'Publier le site' : 'Site déjà publié'}
          >
            {weddingSite?.private ? 'Publier' : 'Publié'}
          </button>

          {/* Export Button */}
          <button
            type="button"
            className="p-1.5 rounded-lg hover:bg-cream-100 transition-colors"
            title="Exporter"
          >
            <span className="material-symbols-outlined text-neutral-800">publish</span>
          </button>
        </>
      }
      sidebar={
        <BuilderSidebar
          tabs={sidebarTabs}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as SidebarTab)}
        />
      }
    >
      {/* Left: Preview with section highlighting inside iframe */}
      <div className="h-full overflow-hidden relative">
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
            onFieldUpdate={handleFieldUpdate}
            isReloading={isUpdating}
          />
        </div>

        {/* Add Section Button */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10" style={{ marginLeft: '-157px' }}>
          <AddSectionDropdown onAddSection={handleAddSection} />
        </div>
      </div>
    </BuilderLayout>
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
}

type CustomizePanelProps = {
  formKey: string;
  weddingSite: ReturnType<typeof useWeddingSite>['data'];
  siteExists: boolean;
  currentTheme: WeddingSiteTheme;
  coupleName?: string;
  onThemeChange: (theme: WeddingSiteTheme) => void;
  onSubmit: (data: FormSubmitData) => void;
  onChangeDetected: (hasChanges: boolean) => void;
  onPreviewRefresh: () => void;
};

type CustomizationState = {
  theme: string | null;
  titleFont: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
};

function useAutoSaveCustomization(
  siteExists: boolean,
  serverState: CustomizationState,
  localState: CustomizationState,
  updateSite: ReturnType<typeof useUpdateWeddingSite>['mutate'],
  onSaved?: () => void,
) {
  const lastSavedRef = useRef<string>(JSON.stringify(serverState));
  const localRef = useRef<CustomizationState>(localState);
  const isSavingRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep localRef in sync
  useEffect(() => {
    localRef.current = localState;
  });

  // Update lastSaved when server state changes (from GET response)
  useEffect(() => {
    lastSavedRef.current = JSON.stringify(serverState);
  }, [serverState]);

  // Single interval — created once, destroyed once
  useEffect(() => {
    if (!siteExists) return;

    // Guard: only one interval ever
    if (intervalRef.current) return;

    intervalRef.current = setInterval(() => {
      if (isSavingRef.current) return;

      const currentJson = JSON.stringify(localRef.current);
      if (currentJson === lastSavedRef.current) return;

      isSavingRef.current = true;
      const snapshot = { ...localRef.current };

      updateSite(
        {
          ...(snapshot.theme !== null ? { theme: snapshot.theme as WeddingSiteTheme } : { theme: null }),
          titleFont: snapshot.titleFont,
          backgroundColor: snapshot.backgroundColor,
          textColor: snapshot.textColor,
          accentColor: snapshot.accentColor,
        },
        {
          onSuccess: () => {
            lastSavedRef.current = JSON.stringify(snapshot);
            onSaved?.();
          },
          onSettled: () => {
            isSavingRef.current = false;
          },
        },
      );
    }, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [siteExists, updateSite]);
}

function CustomizePanel({
  formKey,
  weddingSite,
  siteExists,
  currentTheme,
  coupleName,
  onThemeChange,
  onSubmit,
  onChangeDetected,
  onPreviewRefresh,
}: CustomizePanelProps) {
  const { mutate: updateSite } = useUpdateWeddingSite();

  const serverState: CustomizationState = {
    theme: weddingSite?.theme || null,
    titleFont: weddingSite?.titleFont || 'Instrument Serif',
    backgroundColor: weddingSite?.backgroundColor || '#FAF4E7',
    textColor: weddingSite?.textColor || '#2A2825',
    accentColor: weddingSite?.accentColor || '#E2D3B2',
  };

  const [theme, setTheme] = useState<string | null>(serverState.theme);
  const [titleFont, setTitleFont] = useState(serverState.titleFont);
  const [backgroundColor, setBackgroundColor] = useState(serverState.backgroundColor);
  const [textColor, setTextColor] = useState(serverState.textColor);
  const [accentColor, setAccentColor] = useState(serverState.accentColor);

  // Sync local state when server data changes (e.g., after theme change)
  const [prevServerKey, setPrevServerKey] = useState(JSON.stringify(serverState));
  const serverKey = JSON.stringify(serverState);
  if (serverKey !== prevServerKey) {
    setPrevServerKey(serverKey);
    setTheme(serverState.theme);
    setTitleFont(serverState.titleFont);
    setBackgroundColor(serverState.backgroundColor);
    setTextColor(serverState.textColor);
    setAccentColor(serverState.accentColor);
  }

  const localState: CustomizationState = { theme, titleFont, backgroundColor, textColor, accentColor };

  useAutoSaveCustomization(siteExists, serverState, localState, updateSite, onPreviewRefresh);

  return (
    <div className="px-5 py-4 space-y-4">
      {/* Theme Cards */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Thème
        </label>
        <ThemeCards
          selectedTheme={theme}
          onSelect={onThemeChange}
        />
      </div>

      {/* Font */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          Typography
        </label>
        <FontDropdown
          value={titleFont}
          onChange={(font) => { setTitleFont(font); setTheme(null); }}
          fonts={['Instrument Serif', 'Anton', 'IM Fell French Canon', 'Just Another Hand', 'Playfair Display', 'Cormorant Garamond']}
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
            onChange={(color) => { setBackgroundColor(color); setTheme(null); }}
          />
          <ColorPicker
            label="Couleur du texte"
            value={textColor}
            onChange={(color) => { setTextColor(color); setTheme(null); }}
          />
          <ColorPicker
            label="Couleur d'accent"
            value={accentColor}
            onChange={(color) => { setAccentColor(color); setTheme(null); }}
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
        coupleName={coupleName}
      />
    </div>
  );
}

type SecurityPanelProps = {
  weddingSite: ReturnType<typeof useWeddingSite>['data'];
  siteExists: boolean;
  onSecurityUpdate: (data: { private?: boolean; password?: string | null }) => void;
  isSaving: boolean;
};

function SecurityPanel({
  weddingSite,
  siteExists,
  onSecurityUpdate,
  isSaving,
}: SecurityPanelProps) {
  // Initialize state from database values
  const dbIsPrivate = weddingSite?.private ?? true;
  const dbPassword = weddingSite?.password ?? null;

  // Use a key to reset local state when DB values change
  const dbKey = `${dbIsPrivate}-${dbPassword}`;
  const [prevDbKey, setPrevDbKey] = useState(dbKey);
  const [isPrivate, setIsPrivate] = useState(dbIsPrivate);
  const [isPasswordProtected, setIsPasswordProtected] = useState(!!dbPassword);
  const [password, setPassword] = useState(dbPassword || '');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Sync state when database values change (without useEffect)
  if (dbKey !== prevDbKey) {
    setPrevDbKey(dbKey);
    setIsPrivate(dbIsPrivate);
    setIsPasswordProtected(!!dbPassword);
    setPassword(dbPassword || '');
  }

  // Check if there are unsaved changes
  const visibilityChanged = isPrivate !== dbIsPrivate;
  const passwordChanged = isPasswordProtected
    ? password !== (dbPassword || '')
    : !!dbPassword; // If disabling password protection, check if there was a password before
  const hasChanges = visibilityChanged || passwordChanged;

  // Validate password
  function validatePassword(): boolean {
    if (isPasswordProtected && password.length < 4) {
      setPasswordError('Le mot de passe doit contenir au moins 4 caractères');
      return false;
    }
    setPasswordError(null);
    return true;
  }

  function handleSave() {
    if (!validatePassword()) return;

    const updateData: { private?: boolean; password?: string | null } = {};

    if (visibilityChanged) {
      updateData.private = isPrivate;
    }

    if (passwordChanged) {
      updateData.password = isPasswordProtected ? password : null;
    }

    onSecurityUpdate(updateData);
  }

  function handlePasswordProtectionToggle() {
    const newValue = !isPasswordProtected;
    setIsPasswordProtected(newValue);
    if (!newValue) {
      setPassword('');
      setPasswordError(null);
    }
  }

  return (
    <div className="px-5 py-6 space-y-8">
      {/* Section 1: Accès au site de mariage */}
      <div className="flex flex-col gap-[7px]">
        {/* Section Title */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-black tracking-[-0.02em] leading-[150%]">
            Accès au site de mariage
          </h3>
          <div className="w-full h-px bg-[#E5DFD1]" />
        </div>

        <div className="flex flex-col gap-[5px]">
          <div className="flex items-center justify-between py-1">
            <span className={`text-sm font-medium text-black leading-[150%] tracking-[-0.02em] ${!siteExists ? 'opacity-50' : ''}`}>
              {isPrivate ? 'Site non publié' : 'Site publié'}
            </span>
            <button
              type="button"
              onClick={() => siteExists && setIsPrivate(!isPrivate)}
              disabled={!siteExists}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                !siteExists
                  ? 'bg-neutral-200 cursor-not-allowed'
                  : !isPrivate
                    ? 'bg-[#FF696C]'
                    : 'bg-[#E5DFD1]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  !isPrivate ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <p className="text-[10px] text-neutral-400 leading-[150%] tracking-[-0.02em]">
            Rendez votre site visible pour vos invités en l&apos;activant.
          </p>
        </div>
      </div>

      {/* Section 2: Sécurité du site de mariage */}
      <div className="flex flex-col gap-[7px]">
        {/* Section Title */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-black tracking-[-0.02em] leading-[150%]">
            Sécurité du site de mariage
          </h3>
          <div className="w-full h-px bg-[#E5DFD1]" />
        </div>

        {/* Password Protection Checkbox */}
        <label
          className={`flex items-center gap-1 py-1 cursor-pointer ${!siteExists ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Checkbox
            checked={isPasswordProtected}
            onChange={() => siteExists && handlePasswordProtectionToggle()}
            disabled={!siteExists}
          />
          <span className="text-sm font-medium text-black tracking-[-0.02em] leading-[150%]">
            Protéger le site par un mot de passe
          </span>
        </label>

        {/* Password Input - Only show when password protection is enabled */}
        {isPasswordProtected && (
          <div className="flex flex-col gap-1">
            <input
              type="text"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="Mot de passe"
              disabled={!siteExists}
              className={`w-full px-[10px] py-2 bg-cream-50 border rounded-xl text-sm font-medium text-neutral-600 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 tracking-[-0.02em] ${
                passwordError ? 'border-red-400' : 'border-[#E5DFD1]'
              }`}
            />
            {passwordError && (
              <p className="text-xs text-red-500">{passwordError}</p>
            )}
          </div>
        )}
      </div>

      {/* Save Button - Only show when there are changes */}
      {hasChanges && siteExists && (
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="w-full py-2.5 bg-neutral-900 text-white text-sm font-medium rounded-xl hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <>
              <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
              Enregistrement...
            </>
          ) : (
            'Enregistrer les modifications'
          )}
        </button>
      )}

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

type CheckboxProps = {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
};

function Checkbox({ checked, onChange, disabled }: CheckboxProps) {
  return (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className={`w-[18px] h-[18px] rounded flex items-center justify-center shrink-0 transition-colors ${
        checked
          ? 'bg-[#FFC2C3]'
          : 'bg-cream-50 border border-[#E5DFD1]'
      } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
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
    </button>
  );
}
