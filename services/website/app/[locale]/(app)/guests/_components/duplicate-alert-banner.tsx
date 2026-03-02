'use client';

import { useTranslations } from 'next-intl';
import type { DuplicateGroup, ExtendedGuest } from '@/hooks/use-guests';

type DuplicateAlertBannerProps = {
  duplicateGroups: DuplicateGroup[];
  guests: ExtendedGuest[];
  onDismiss: () => void;
  isDismissing?: boolean;
};

export function DuplicateAlertBanner({ duplicateGroups, guests, onDismiss, isDismissing }: DuplicateAlertBannerProps) {
  const t = useTranslations('guests.duplicates');

  if (duplicateGroups.length === 0) return null;

  const guestNameMap = new Map(guests.map(g => [g.id, g.name]));

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3">
      <span className="material-symbols-outlined text-[20px] text-amber-600 mt-0.5">warning</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-amber-800">
          {t('title', { count: duplicateGroups.length })}
        </p>
        <ul className="mt-1 space-y-0.5">
          {duplicateGroups.map((group) => {
            const nameA = guestNameMap.get(group.guestIds[0]) || '?';
            const nameB = guestNameMap.get(group.guestIds[1]) || '?';
            return (
              <li key={group.guestIds.join('-')} className="text-xs text-amber-700">
                {nameA} / {nameB}{' '}
                <span className="text-amber-500">
                  ({t(group.reason === 'same_email' ? 'same_email' : 'similar_name')})
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        disabled={isDismissing}
        className="shrink-0 p-1 rounded hover:bg-amber-100 transition-colors disabled:opacity-50"
        title={t('dismiss')}
      >
        <span className="material-symbols-outlined text-[18px] text-amber-500">close</span>
      </button>
    </div>
  );
}
