'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { GuestForm } from './guest-form';
import type { Guest } from '@junea/database';

type ExtendedGuest = Guest & {
  menu?: { id: number; name: string };
};

type EditGuestModalProps = {
  isOpen: boolean;
  guest: ExtendedGuest | null;
  onClose: () => void;
  onSuccess: () => void;
};

export function EditGuestModal({ isOpen, guest, onClose, onSuccess }: EditGuestModalProps) {
  const t = useTranslations('guests');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !guest) return null;

  const handleSubmit = async (formData: {
    name: string;
    telephone: string;
    address: string;
    table: string;
    menuId: number | null;
  }) => {
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/guests/${guest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update guest');
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating guest:', error);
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
            {t('form.edit_title')}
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
          initialData={{
            name: guest.name || '',
            telephone: guest.telephone || '',
            address: guest.address || '',
            table: guest.table || '',
            menuId: guest.menuId || null,
          }}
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

