'use client';

import { useTranslations } from 'next-intl';
import { InlineTextCell } from './inline-text-cell';

type GuestNameCellProps = {
  guestId: string;
  name: string;
  telephone: string | null;
  contact: string | null;
  address: string | null;
  editingField: string | null;
  onStartEditing: (guestId: string, field: string) => void;
  onSave: (guestId: string, field: string, value: string) => void;
  onCancel: () => void;
};

export function GuestNameCell({
  guestId,
  name,
  telephone,
  contact,
  address,
  editingField,
  onStartEditing,
  onSave,
  onCancel,
}: GuestNameCellProps) {
  const t = useTranslations('guests');

  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-black/[0.04] flex items-center justify-center overflow-hidden">
        <span className="text-[10px] font-medium text-neutral-600">
          {(name || '?').charAt(0)}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <InlineTextCell
          value={name || ''}
          guestId={guestId}
          field="name"
          isEditing={editingField === 'name'}
          onStartEditing={onStartEditing}
          onSave={onSave}
          onCancel={onCancel}
          className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-black"
          placeholder={t('table.unknown_guest')}
        />
        <InlineTextCell
          value={telephone || ''}
          guestId={guestId}
          field="telephone"
          isEditing={editingField === 'telephone'}
          onStartEditing={onStartEditing}
          onSave={onSave}
          onCancel={onCancel}
          className="text-[11px] leading-[140%] text-neutral-400"
          placeholder={t('table.add_phone')}
        />
        <InlineTextCell
          value={contact || ''}
          guestId={guestId}
          field="contact"
          isEditing={editingField === 'contact'}
          onStartEditing={onStartEditing}
          onSave={onSave}
          onCancel={onCancel}
          className="text-[11px] leading-[140%] text-neutral-400"
          placeholder={t('table.add_contact')}
        />
        <InlineTextCell
          value={address || ''}
          guestId={guestId}
          field="address"
          isEditing={editingField === 'address'}
          onStartEditing={onStartEditing}
          onSave={onSave}
          onCancel={onCancel}
          className="text-[11px] leading-[140%] text-neutral-400"
          placeholder={t('table.add_address')}
        />
      </div>
    </div>
  );
}
