'use client';

import { useTranslations } from 'next-intl';

type CagnotteSettingsPanelProps = {
  isPublished: boolean;
  isToggling: boolean;
  onTogglePublish: () => void;
};

export function CagnotteSettingsPanel({
  isPublished,
  isToggling,
  onTogglePublish,
}: CagnotteSettingsPanelProps) {
  const t = useTranslations('cagnotte.builder');

  return (
    <div className="px-5 py-6 space-y-6">
      {/* Visibility Section */}
      <div className="flex flex-col gap-[7px]">
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
            {t('settings.visibility_title')}
          </h4>
          <div className="w-full h-px bg-[#E5DFD1]" />
        </div>

        <div className="flex flex-col gap-[5px]">
          <div className="flex items-center justify-between py-1">
            <span className="text-sm font-medium text-black leading-[150%] tracking-[-0.02em]">
              {isPublished ? t('settings.published') : t('settings.unpublished')}
            </span>
            <button
              type="button"
              onClick={onTogglePublish}
              disabled={isToggling}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isToggling
                  ? 'bg-neutral-300 cursor-wait'
                  : isPublished
                    ? 'bg-[#FF696C]'
                    : 'bg-[#E5DFD1]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isPublished ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <p className="text-[10px] text-neutral-400 leading-[150%] tracking-[-0.02em]">
            {t('settings.visibility_help')}
          </p>
        </div>
      </div>
    </div>
  );
}
