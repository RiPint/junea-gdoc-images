'use client';

import { useTranslations } from 'next-intl';

type GuestBulkActionBarProps = {
  count: number;
  onDelete: () => void;
  onClear: () => void;
};

export function GuestBulkActionBar({ count, onDelete, onClear }: GuestBulkActionBarProps) {
  const t = useTranslations('guests');

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-xl bg-neutral-900 px-4 py-2.5 shadow-xxlarge animate-[fadeIn_100ms_ease-out]">
      <span className="text-sm font-medium text-white">
        {t('actions.selected_count', { count })}
      </span>
      <button
        type="button"
        onClick={onDelete}
        className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
      >
        <span className="material-symbols-outlined text-[16px]">delete</span>
        {t('actions.delete')}
      </button>
      <button
        type="button"
        onClick={onClear}
        className="flex items-center justify-center rounded-lg p-1.5 text-white/60 transition-colors hover:text-white"
        title={t('actions.cancel')}
      >
        <span className="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  );
}
