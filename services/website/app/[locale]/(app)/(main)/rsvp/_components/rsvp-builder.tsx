'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback, useRef } from 'react';
import { RsvpFormPreview } from './rsvp-form-preview';
import { RsvpCustomizePanel } from './rsvp-customize-panel';
import { RsvpSharePopover } from './rsvp-share-view';
import { FormConfig, createDefaultQuestions, migrateQuestions } from './rsvp-types';
import { BuilderLayout } from '@/components/builder/builder-layout';
import { DeviceToggle } from '@/components/builder/device-toggle';
import {
  getRsvpFormConfig,
  saveRsvpFormConfig,
  getWeddingShareToken,
  toggleRsvpFormVisibility,
} from '@actions/rsvp-form';

type DeviceMode = 'desktop' | 'mobile';

function createDefaultConfig(): FormConfig {
  return {
    theme: 'elegant',
    coverImage: null,
    title: 'Mariage de [Prénom1] & [Prénom2]',
    subtitle: 'MERCI DE CONFIRMER VOTRE PRÉSENCE',
    questions: createDefaultQuestions(),
    allowPlusOne: true,
    allowChildren: true,
    individualResponse: false,
    password: null,
    titleFont: null,
    backgroundColor: null,
    textColor: null,
    accentColor: null,
    coverImageHeight: 200,
    coverImagePosition: "center",
    childrenAgeThreshold: 12,
  };
}

export function RsvpBuilder() {
  const t = useTranslations('rsvp');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [weddingToken, setWeddingToken] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [showSharePopover, setShowSharePopover] = useState(false);
  const shareButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    async function loadConfig() {
      try {
        const [savedConfig, token] = await Promise.all([
          getRsvpFormConfig(),
          getWeddingShareToken(),
        ]);
        if (savedConfig) {
          const { questions, migrated } = migrateQuestions(savedConfig.questions as unknown[]);
          const loadedConfig: FormConfig = {
            theme: savedConfig.theme,
            coverImage: savedConfig.coverImage,
            title: savedConfig.title,
            subtitle: savedConfig.subtitle,
            questions,
            allowPlusOne: savedConfig.allowPlusOne ?? true,
            allowChildren: savedConfig.allowChildren ?? true,
            individualResponse: savedConfig.individualResponse ?? false,
            password: savedConfig.password ?? null,
            titleFont: savedConfig.titleFont ?? null,
            backgroundColor: savedConfig.backgroundColor ?? null,
            textColor: savedConfig.textColor ?? null,
            accentColor: savedConfig.accentColor ?? null,
            coverImageHeight: savedConfig.coverImageHeight ?? 200,
            coverImagePosition: savedConfig.coverImagePosition ?? "center",
            childrenAgeThreshold: savedConfig.childrenAgeThreshold ?? 12,
          };
          setFormConfig(loadedConfig);
          setIsPublic(savedConfig.isPublic);

          // Auto-persist migration so it only runs once
          if (migrated) {
            await saveRsvpFormConfig({
              theme: loadedConfig.theme,
              coverImage: loadedConfig.coverImage,
              title: loadedConfig.title,
              subtitle: loadedConfig.subtitle,
              questions: loadedConfig.questions,
              allowPlusOne: loadedConfig.allowPlusOne,
              allowChildren: loadedConfig.allowChildren,
              individualResponse: loadedConfig.individualResponse,
              password: loadedConfig.password,
              titleFont: loadedConfig.titleFont,
              backgroundColor: loadedConfig.backgroundColor,
              textColor: loadedConfig.textColor,
              accentColor: loadedConfig.accentColor,
              coverImageHeight: loadedConfig.coverImageHeight,
              coverImagePosition: loadedConfig.coverImagePosition,
              childrenAgeThreshold: loadedConfig.childrenAgeThreshold,
            });
          }
        } else {
          setFormConfig(createDefaultConfig());
        }
        setWeddingToken(token);
      } catch (error) {
        console.error('Failed to load RSVP config:', error);
        setFormConfig(createDefaultConfig());
      } finally {
        setIsLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Debounced save
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleConfigChange = useCallback((newConfig: FormConfig) => {
    setFormConfig(newConfig);

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    setIsSaving(true);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const result = await saveRsvpFormConfig({
          theme: newConfig.theme,
          coverImage: newConfig.coverImage,
          title: newConfig.title,
          subtitle: newConfig.subtitle,
          questions: newConfig.questions,
          allowPlusOne: newConfig.allowPlusOne,
          allowChildren: newConfig.allowChildren,
          individualResponse: newConfig.individualResponse,
          password: newConfig.password,
          titleFont: newConfig.titleFont,
          backgroundColor: newConfig.backgroundColor,
          textColor: newConfig.textColor,
          accentColor: newConfig.accentColor,
          coverImageHeight: newConfig.coverImageHeight,
          coverImagePosition: newConfig.coverImagePosition,
          childrenAgeThreshold: newConfig.childrenAgeThreshold,
        });
        if (!result.success) {
          console.error('Failed to save RSVP config:', result.error);
        }
      } catch (error) {
        console.error('Failed to save RSVP config:', error);
      } finally {
        setIsSaving(false);
      }
    }, 500);
  }, []);

  async function handleToggleVisibility() {
    setIsToggling(true);
    try {
      const result = await toggleRsvpFormVisibility();
      if (result.success && result.isPublic !== undefined) {
        setIsPublic(result.isPublic);
      }
    } catch (error) {
      console.error('Failed to toggle visibility:', error);
    } finally {
      setIsToggling(false);
    }
  }

  function handlePreview() {
    if (weddingToken) {
      window.open(`/r/${weddingToken}`, '_blank');
    }
  }

  if (isLoading || !formConfig) {
    return (
      <div className="flex flex-col flex-1 px-8 pt-6 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
      </div>
    );
  }

  return (
    <BuilderLayout
      title={t('title')}
      subtitle={t('builder.description')}
      isSaving={isSaving}
      savingLabel={t('builder.saving')}
      controls={
        <>
          <DeviceToggle
            mode={deviceMode}
            onModeChange={setDeviceMode}
            desktopTitle={t('builder.controls.desktop_view')}
            mobileTitle={t('builder.controls.mobile_view')}
          />

          {/* Preview Button */}
          <button
            type="button"
            onClick={handlePreview}
            disabled={!weddingToken}
            className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
              weddingToken
                ? 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]'
                : 'bg-[#F6F2E9] text-neutral-400 cursor-not-allowed'
            }`}
            title={!weddingToken ? t('builder.controls.preview_disabled') : t('builder.controls.preview_title')}
          >
            {t('builder.controls.preview')}
          </button>

          {/* Publish / Unpublish Button */}
          <button
            type="button"
            onClick={handleToggleVisibility}
            disabled={isToggling}
            className={`px-4 py-1 text-[14px] font-medium leading-[150%] tracking-[-0.02em] rounded-[8px] transition-colors ${
              isToggling
                ? 'bg-cream-100 text-neutral-400 cursor-wait'
                : isPublic
                  ? 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]'
                  : 'bg-[#FFDC8E] text-neutral-900 hover:bg-[#FFD470]'
            }`}
            title={isPublic ? t('builder.controls.unpublish_title') : t('builder.controls.publish_title')}
          >
            {isToggling ? (
              <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
            ) : isPublic ? (
              t('builder.controls.unpublish')
            ) : (
              t('builder.controls.publish')
            )}
          </button>

          {/* Share Button */}
          <button
            ref={shareButtonRef}
            type="button"
            onClick={() => setShowSharePopover(!showSharePopover)}
            className="p-1.5 rounded-lg hover:bg-cream-100 transition-colors"
            title={t('builder.controls.share')}
          >
            <span className="material-symbols-outlined text-neutral-800">ios_share</span>
          </button>

          {/* Share Popover */}
          <RsvpSharePopover
            weddingToken={weddingToken}
            formConfig={formConfig}
            isPublic={isPublic}
            isOpen={showSharePopover}
            onClose={() => setShowSharePopover(false)}
            anchorRef={shareButtonRef}
          />
        </>
      }
      sidebar={
        <RsvpCustomizePanel
          config={formConfig}
          onConfigChange={handleConfigChange}
        />
      }
    >
      {/* Left Content Area */}
      <div className={deviceMode === 'mobile' ? 'flex justify-center bg-cream-100 h-full' : ''}>
        <div className={deviceMode === 'mobile' ? 'w-[375px] my-4' : ''}>
          <RsvpFormPreview
            config={formConfig}
            onConfigChange={handleConfigChange}
            onQuestionChange={handleConfigChange}
          />
        </div>
      </div>
    </BuilderLayout>
  );
}
