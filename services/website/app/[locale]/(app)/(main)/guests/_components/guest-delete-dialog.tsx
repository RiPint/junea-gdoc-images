'use client';

import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';

type GuestDeleteDialogProps = {
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
  dialogRef: RefObject<HTMLDivElement | null>;
  count?: number;
};

export function GuestDeleteDialog({
  onClose,
  onConfirm,
  isDeleting,
  dialogRef,
  count,
}: GuestDeleteDialogProps) {
  const t = useTranslations('guests');

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]"
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
            <span className="material-symbols-outlined text-red-500">warning</span>
          </div>
          <h3 className="font-heading text-lg font-bold text-neutral-900">
            {t('actions.delete')}
          </h3>
        </div>
        <p className="mb-6 text-sm text-neutral-600">
          {count && count > 1
            ? t('actions.confirm_bulk_delete', { count })
            : t('actions.confirm_delete')}
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
          >
            {t('actions.cancel')}
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
          >
            {isDeleting ? t('actions.deleting') : t('actions.delete')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
