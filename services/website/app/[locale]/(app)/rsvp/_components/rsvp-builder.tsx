'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback } from 'react';
import { RsvpFormPreview } from './rsvp-form-preview';
import { RsvpCustomizePanel } from './rsvp-customize-panel';
import { RsvpShareView } from './rsvp-share-view';
import { RsvpResponsesView } from './rsvp-responses-view';
import { FormConfig, createDefaultQuestions, Question } from './rsvp-types';
import { getRsvpFormConfig, saveRsvpFormConfig, getWeddingShareToken } from '@actions/rsvp-form';

type TabType = 'customize' | 'preview' | 'responses';

function createDefaultConfig(): FormConfig {
  return {
    theme: 'elegant',
    coverImage: null,
    title: 'Mariage de [Prénom1] & [Prénom2]',
    subtitle: 'MERCI DE CONFIRMER VOTRE PRÉSENCE',
    questions: createDefaultQuestions(),
  };
}

export function RsvpBuilder() {
  const t = useTranslations('rsvp');
  const [activeTab, setActiveTab] = useState<TabType>('customize');
  const [showPanel, setShowPanel] = useState(true);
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

  // ANY change = immediate save
  const handleConfigChange = useCallback(async (newConfig: FormConfig) => {
    setFormConfig(newConfig);
    setIsSaving(true);
    try {
      await saveRsvpFormConfig({
        theme: newConfig.theme,
        coverImage: newConfig.coverImage,
        title: newConfig.title,
        subtitle: newConfig.subtitle,
        questions: newConfig.questions,
      });
    } catch (error) {
      console.error('Failed to save RSVP config:', error);
    } finally {
      setIsSaving(false);
    }
  }, []);

  const isCustomizeTab = activeTab === 'customize';
  const isPreviewTab = activeTab === 'preview';
  const isResponsesTab = activeTab === 'responses';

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
              onClick={() => setActiveTab('customize')}
              className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                isCustomizeTab
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]/50'
              }`}
            >
              {t('builder.tabs.customize')}
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                isPreviewTab
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]/50'
              }`}
            >
              {t('builder.tabs.preview')}
            </button>
            <button
              onClick={() => setActiveTab('responses')}
              className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                isResponsesTab
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]/50'
              }`}
            >
              {t('builder.tabs.responses')}
            </button>
          </div>

          {/* Panel toggle button - only show on customize tab */}
          {isCustomizeTab && (
            <button 
              onClick={() => setShowPanel(!showPanel)}
              className={`px-1.5 pt-1.5 rounded-lg transition-colors ${showPanel ? 'bg-[#EBE6DB]' : 'hover:bg-cream-100'}`}
              title={showPanel ? t('builder.panel.hide') : t('builder.panel.show')}
            >
              <span className="material-symbols-outlined text-neutral-900">tune</span>
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content */}
      <div className="flex flex-1 gap-0 overflow-hidden">
        {isCustomizeTab && (
          <>
            {/* Form Preview - Customize Mode */}
            <div className="flex-1 overflow-y-auto">
              <RsvpFormPreview 
                config={formConfig} 
                onConfigChange={handleConfigChange}
                onQuestionChange={handleConfigChange}
              />
            </div>

            {/* Customize Panel */}
            {showPanel && (
              <RsvpCustomizePanel
                config={formConfig}
                onConfigChange={handleConfigChange}
                onClose={() => setShowPanel(false)}
              />
            )}
          </>
        )}

        {isPreviewTab && (
          <RsvpShareView showPanel={showPanel} weddingToken={weddingToken} />
        )}

        {isResponsesTab && (
          <RsvpResponsesView showPanel={showPanel} />
        )}
      </div>
    </div>
  );
}
