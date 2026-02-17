'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback, useRef } from 'react';
import { RsvpFormPreview } from './rsvp-form-preview';
import { RsvpCustomizePanel } from './rsvp-customize-panel';
import { RsvpShareView } from './rsvp-share-view';
import { FormConfig, createDefaultQuestions, Question } from './rsvp-types';
import { getRsvpFormConfig, saveRsvpFormConfig, getWeddingShareToken } from '@actions/rsvp-form';

type TabType = 'form' | 'share';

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
  const [activeTab, setActiveTab] = useState<TabType>('form');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [weddingToken, setWeddingToken] = useState<string | null>(null);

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

  // Debounced save — updates state instantly, saves after 500ms of no changes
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

  const isFormTab = activeTab === 'form';
  const isShareTab = activeTab === 'share';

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

        {/* Tab Switcher */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                isFormTab
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]/50'
              }`}
            >
              Formulaire
            </button>
            <button
              onClick={() => setActiveTab('share')}
              className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                isShareTab
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]/50'
              }`}
            >
              {t('builder.tabs.preview')}
            </button>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content - Fixed sidebar always visible */}
      <div className="flex flex-1 gap-0 overflow-hidden">
        {/* Left Content Area */}
        <div className="flex-1 overflow-y-auto">
          {isFormTab && (
            <RsvpFormPreview 
              config={formConfig} 
              onConfigChange={handleConfigChange}
              onQuestionChange={handleConfigChange}
            />
          )}
          {isShareTab && (
            <RsvpShareView weddingToken={weddingToken} formConfig={formConfig} />
          )}
        </div>

        {/* Fixed Customize Panel - Always visible */}
        <RsvpCustomizePanel
          config={formConfig}
          onConfigChange={handleConfigChange}
        />
      </div>
    </div>
  );
}
