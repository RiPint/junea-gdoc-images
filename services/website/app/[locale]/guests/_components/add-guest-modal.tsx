'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { GuestForm } from './guest-form';
import { createGuest } from '@actions/guests';
import { useOptimisticGuestUpdate } from '@/hooks/use-guests';

type AddGuestModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export function AddGuestModal({ isOpen, onClose, onSuccess }: AddGuestModalProps) {
  const t = useTranslations('guests');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addGuest: optimisticAddGuest } = useOptimisticGuestUpdate();

  if (!isOpen) return null;

  const handleSubmit = async (formData: {
    name: string;
    telephone: string;
    address: string;
    table: string;
    menuId: number | null;
  }) => {
    setIsSubmitting(true);

    // Optimistic update - instantly add to UI with temp ID
    optimisticAddGuest({
      id: -Date.now(),
      name: formData.name,
      telephone: formData.telephone || null,
      address: formData.address || null,
      table: formData.table || null,
      menuId: formData.menuId,
      weddingId: 0,
      attendanceStatus: 'created',
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });

    onClose();

    try {
      await createGuest(formData);
      // Sync with server to get real ID
      onSuccess();
    } catch (error) {
      console.error('Error creating guest:', error);
      // On error, invalidate to restore correct state
      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-label="Close modal"
      />

      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xxlarge">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-heading text-xl font-bold text-neutral-900">
            {t('form.add_title')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-cream-100 hover:text-neutral-600"
            title={t('form.cancel')}
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <GuestForm
          onSubmit={handleSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
          submitLabel={t('form.save')}
          submittingLabel={t('form.saving')}
        />
      </div>
    </div>
  );
}
