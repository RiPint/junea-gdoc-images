'use client';

import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import type { CustomQuestion } from '@/hooks/use-guests';

type GuestColumnSelectorProps = {
  position: { top: number; left: number };
  customQuestions: CustomQuestion[];
  visibleQuestions: CustomQuestion[];
  isQuestionVisible: (id: string) => boolean;
  onToggle: (id: string) => void;
  onHideAll: () => void;
  onShowAll: () => void;
  onClose: () => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

export function GuestColumnSelector({
  position,
  customQuestions,
  visibleQuestions,
  isQuestionVisible,
  onToggle,
  onHideAll,
  onShowAll,
  onClose,
  dropdownRef,
}: GuestColumnSelectorProps) {
  const t = useTranslations('guests');

  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] w-64 rounded-xl border border-[#E5DFD1] bg-white p-4 shadow-xlarge"
      style={{ top: position.top, left: position.left }}
    >
      <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD1] pb-2">
        <h3 className="text-sm font-semibold text-neutral-900">{t('actions.columns')}</h3>
        <button type="button" onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {customQuestions.length === 0 ? (
          <p className="text-sm text-neutral-500 py-2">{t('actions.no_questions')}</p>
        ) : (
          customQuestions.map((question) => (
            <label key={question.id} className="flex items-center gap-2 group cursor-pointer">
              <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                isQuestionVisible(question.id)
                  ? 'bg-neutral-900 border-neutral-900'
                  : 'border-neutral-300 bg-white group-hover:border-neutral-400'
              }`}>
                {isQuestionVisible(question.id) && (
                  <span className="material-symbols-outlined text-[12px] text-white">check</span>
                )}
              </div>
              <input
                type="checkbox"
                className="sr-only"
                checked={isQuestionVisible(question.id)}
                onChange={() => onToggle(question.id)}
              />
              <span className="text-sm text-neutral-700 truncate" title={question.label}>
                {question.label}
              </span>
            </label>
          ))
        )}
      </div>

      {visibleQuestions.length > 0 && (
        <button
          type="button"
          onClick={onHideAll}
          className="w-full mt-3 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
        >
          {t('actions.hide_all')}
        </button>
      )}
      {visibleQuestions.length < customQuestions.length && (
        <button
          type="button"
          onClick={onShowAll}
          className="w-full mt-2 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
        >
          {t('actions.show_all')}
        </button>
      )}
    </div>,
    document.body
  );
}
