'use client';

import { useTranslations } from 'next-intl';

type DuplicateCheckDialogProps = {
  matchName: string;
  maskedEmail: string | null;
  headingColor: string;
  onConfirm: () => void;
  onDeny: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
};

export function DuplicateCheckDialog({
  matchName,
  maskedEmail,
  headingColor,
  onConfirm,
  onDeny,
  onCancel,
  isSubmitting,
}: DuplicateCheckDialogProps) {
  const t = useTranslations('rsvp.duplicate_check');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-lg">
        <h3
          className="font-serif text-xl font-normal mb-3"
          style={{ color: headingColor }}
        >
          {t('heading')}
        </h3>

        <p className="text-sm text-neutral-600 mb-1">
          {t('body')}
        </p>
        <p className="text-sm font-medium text-neutral-800 mb-1">
          {matchName}
        </p>
        {maskedEmail && (
          <p className="text-xs text-neutral-400 mb-4">{maskedEmail}</p>
        )}
        {!maskedEmail && <div className="mb-4" />}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl text-white text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: headingColor }}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                {t('submitting')}
              </span>
            ) : (
              t('confirm')
            )}
          </button>

          <button
            type="button"
            onClick={onDeny}
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
          >
            {t('deny')}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="mt-1 text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
