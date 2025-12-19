'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { RsvpFormPreview } from './rsvp-form-preview';
import { RsvpCustomizePanel } from './rsvp-customize-panel';
import { RsvpShareView } from './rsvp-share-view';
import { FormConfig, createDefaultQuestions } from './rsvp-types';

export function RsvpBuilder() {
  const t = useTranslations('rsvp');
  const [activeTab, setActiveTab] = useState<'customize' | 'preview'>('customize');
  const [showPanel, setShowPanel] = useState(true);
  const [formConfig, setFormConfig] = useState<FormConfig>({
    theme: 'elegant',
    coverImage: null,
    title: 'Mariage de [Prénom1] & [Prénom2]',
    subtitle: 'MERCI DE CONFIRMER VOTRE PRÉSENCE',
    questions: createDefaultQuestions(),
  });

  const isCustomizeMode = activeTab === 'customize';

  return (
    <div className="flex flex-col flex-1 px-8 pt-6">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="font-heading text-[32px] font-bold leading-[130%] tracking-[-0.03em] text-neutral-900">
            {t('title')}
          </h2>
          <p className="text-xs text-neutral-900 tracking-[-0.02em] uppercase">
            {t('builder.description')}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('customize')}
              className={`px-2 py-0.5 text-sm font-medium rounded-lg transition-colors ${
                isCustomizeMode
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900'
              }`}
            >
              {t('builder.tabs.customize')}
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-2 py-0.5 text-sm font-medium rounded-lg transition-colors ${
                !isCustomizeMode
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900'
              }`}
            >
              {t('builder.tabs.preview')}
            </button>
            {/* Toggle - switches between modes */}
            <button
              onClick={() => setActiveTab(isCustomizeMode ? 'preview' : 'customize')}
              className="relative w-9 h-5.5 rounded-full border border-neutral-900 transition-colors"
              title={isCustomizeMode ? t('builder.tabs.preview') : t('builder.tabs.customize')}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-neutral-900 transition-all ${
                  !isCustomizeMode ? 'right-0.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          {/* Panel toggle button */}
          <button 
            onClick={() => setShowPanel(!showPanel)}
            className={`px-1.5 pt-1.5 rounded-lg transition-colors ${showPanel ? 'bg-[#EBE6DB]' : 'hover:bg-cream-100'}`}
            title={showPanel ? t('builder.panel.hide') : t('builder.panel.show')}
          >
            <span className="material-symbols-outlined text-neutral-900">tune</span>
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-[#E5DFD1] mb-6" />

      {/* Main Content */}
      <div className="flex flex-1 gap-0 overflow-hidden">
        {isCustomizeMode ? (
          <>
            {/* Form Preview - Customize Mode */}
            <div className="flex-1 overflow-y-auto">
              <RsvpFormPreview config={formConfig} onConfigChange={setFormConfig} />
            </div>

            {/* Customize Panel */}
            {showPanel && (
              <RsvpCustomizePanel
                config={formConfig}
                onConfigChange={setFormConfig}
                onClose={() => setShowPanel(false)}
              />
            )}
          </>
        ) : (
          <>
            {/* Share View - Preview/Aperçu Mode */}
            <RsvpShareView showPanel={showPanel} />
          </>
        )}
      </div>
    </div>
  );
}
