'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback, useRef } from 'react';
import { RsvpFormPreview } from './rsvp-form-preview';
import { RsvpCustomizePanel } from './rsvp-customize-panel';
import { RsvpSharePopover } from './rsvp-share-view';
import { FormConfig, createDefaultQuestions, Question } from './rsvp-types';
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
          setFormConfig({
            theme: savedConfig.theme,
            coverImage: savedConfig.coverImage,
            title: savedConfig.title,
            subtitle: savedConfig.subtitle,
            questions: savedConfig.questions as Question[],
            allowPlusOne: savedConfig.allowPlusOne ?? true,
            allowChildren: savedConfig.allowChildren ?? true,
            individualResponse: savedConfig.individualResponse ?? false,
            password: savedConfig.password ?? null,
            titleFont: savedConfig.titleFont ?? null,
            backgroundColor: savedConfig.backgroundColor ?? null,
            textColor: savedConfig.textColor ?? null,
            coverImageHeight: savedConfig.coverImageHeight ?? 200,
            coverImagePosition: savedConfig.coverImagePosition ?? "center",
            childrenAgeThreshold: savedConfig.childrenAgeThreshold ?? 12,
          });
          setIsPublic(savedConfig.isPublic);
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
          coverImageHeight: newConfig.coverImageHeight,
          coverImagePosition: newConfig.coverImagePosition,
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
                {t('builder.saving')}
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-900 tracking-[-0.02em] uppercase">
            {t('builder.description')}
          </p>
        </div>

        {/* Controls */}
        <div className="relative flex items-center gap-3">
          {/* Device Mode Toggle */}
          <div className="flex items-center gap-1 bg-cream-100 rounded-lg p-1">
            <DeviceButton
              icon="desktop_windows"
              title={t('builder.controls.desktop_view')}
              active={deviceMode === 'desktop'}
              onClick={() => setDeviceMode('desktop')}
            />
            <DeviceButton
              icon="phone_android"
              title={t('builder.controls.mobile_view')}
              active={deviceMode === 'mobile'}
              onClick={() => setDeviceMode('mobile')}
            />
          </div>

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
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content */}
      <div className="flex flex-1 gap-0 overflow-hidden">
        {/* Left Content Area */}
        <div className={`flex-1 overflow-y-auto ${deviceMode === 'mobile' ? 'flex justify-center bg-cream-100' : ''}`}>
          <div className={deviceMode === 'mobile' ? 'w-[375px] my-4' : ''}>
            <RsvpFormPreview
              config={formConfig}
              onConfigChange={handleConfigChange}
              onQuestionChange={handleConfigChange}
            />
          </div>
        </div>

        {/* Fixed Customize Panel */}
        <RsvpCustomizePanel
          config={formConfig}
          onConfigChange={handleConfigChange}
        />
      </div>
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
