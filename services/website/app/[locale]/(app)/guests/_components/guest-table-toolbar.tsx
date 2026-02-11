'use client';

import { useTranslations } from 'next-intl';
import type { RefObject } from 'react';
import type { CustomQuestion } from '@/hooks/use-guests';

type GuestTableToolbarProps = {
  searchQuery: string;
  onSearch: (value: string) => void;
  onClearSearch: () => void;
  filterButtonRef: RefObject<HTMLButtonElement | null>;
  showFilterModal: boolean;
  onToggleFilter: () => void;
  activeFilterCount: number;
  columnButtonRef: RefObject<HTMLButtonElement | null>;
  showColumnModal: boolean;
  onToggleColumn: () => void;
  customQuestions: CustomQuestion[];
  visibleQuestions: CustomQuestion[];
};

export function GuestTableToolbar({
  searchQuery,
  onSearch,
  onClearSearch,
  filterButtonRef,
  showFilterModal,
  onToggleFilter,
  activeFilterCount,
  columnButtonRef,
  showColumnModal,
  onToggleColumn,
  customQuestions,
  visibleQuestions,
}: GuestTableToolbarProps) {
  const t = useTranslations('guests');

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F6F2E9] p-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          ref={filterButtonRef}
          type="button"
          className={`flex h-7 w-7 items-center justify-center rounded-2xl transition-colors relative ${showFilterModal || activeFilterCount > 0 ? 'bg-black text-white' : 'hover:bg-white/80 text-black'}`}
          onClick={onToggleFilter}
          title="Filter"
        >
          <span className="material-symbols-outlined text-[16px]">tune</span>
          {activeFilterCount > 0 && !showFilterModal && (
            <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#CA390C] border border-white" />
          )}
        </button>
        {customQuestions.length > 0 && (
          <button
            ref={columnButtonRef}
            type="button"
            className={`flex h-7 items-center gap-1.5 px-2 rounded-2xl transition-colors relative ${showColumnModal ? 'bg-black text-white' : 'hover:bg-white/80 text-black'}`}
            onClick={onToggleColumn}
            title={t('actions.columns')}
          >
            <span className="material-symbols-outlined text-[16px]">view_column</span>
            <span className="text-xs font-medium">{t('actions.columns')}</span>
            <span className="text-xs opacity-70">({visibleQuestions.length})</span>
          </button>
        )}
      </div>

      <div className="relative">
        <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-black/20">search</span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t('actions.search')}
          className="h-[29px] rounded-2xl border border-black/10 bg-white/80 pl-8 pr-7 text-sm text-black placeholder-black/20 focus:outline-none focus:border-black/20 w-[160px]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={onClearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/60"
          >
            <span className="material-symbols-outlined text-[14px]">close</span>
          </button>
        )}
      </div>
    </div>
  );
}
