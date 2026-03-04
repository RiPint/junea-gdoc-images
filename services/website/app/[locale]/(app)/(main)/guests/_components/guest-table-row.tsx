'use client';

import { Fragment, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { GuestRowActions } from './guest-row-actions';
import { GuestNameCell } from './guest-name-cell';
import { InlineTextCell } from './inline-text-cell';
import {
  StatusBadge,
  MenuBadge,
  CompanionsBadge,
  RsvpSubmissionCell,
  formatRsvpDateTime,
} from './guest-table-cells';
import type { ExtendedGuest, CustomQuestion, ChildGuest } from '@/hooks/use-guests';

type GuestTableRowProps = {
  guest: ExtendedGuest;
  isSelected: boolean;
  isExpanded: boolean;
  visibleQuestions: CustomQuestion[];
  statusDropdownGuestId: string | null;
  companionsDropdownGuestId: string | null;
  editingCell: { guestId: string; field: string } | null;
  menuDropdownGuestId: string | null;
  onToggleSelection: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onOpenStatusDropdown: (guestId: string, rect: DOMRect, status: string) => void;
  onOpenCompanionsDropdown: (guestId: string, rect: DOMRect, children: ChildGuest[], plusOneName: string | null) => void;
  onRequestDelete: (id: string) => void;
  onStartEditing: (guestId: string, field: string) => void;
  onCancelEditing: () => void;
  onInlineEdit: (guestId: string, field: string, value: string) => void;
  onInlineTableEdit: (guestId: string, field: string, value: string) => void;
  onOpenMenuDropdown: (guestId: string, rect: DOMRect, menuId: string | null, menuName: string | undefined) => void;
};

export function GuestTableRow({
  guest,
  isSelected,
  isExpanded,
  visibleQuestions,
  statusDropdownGuestId,
  companionsDropdownGuestId,
  editingCell,
  menuDropdownGuestId,
  onToggleSelection,
  onToggleExpand,
  onOpenStatusDropdown,
  onOpenCompanionsDropdown,
  onRequestDelete,
  onStartEditing,
  onCancelEditing,
  onInlineEdit,
  onInlineTableEdit,
  onOpenMenuDropdown,
}: GuestTableRowProps) {
  const t = useTranslations('guests');
  const menuButtonRef = useRef<HTMLTableCellElement>(null);
  const hasMultipleSubmissions = guest.rsvpSubmissions && guest.rsvpSubmissions.length > 1;
  const editingFieldForGuest = editingCell?.guestId === guest.id ? editingCell.field : null;

  return (
    <Fragment>
      <tr
        className={`group h-10 transition-colors ${hasMultipleSubmissions ? 'cursor-pointer' : ''} ${isSelected ? 'bg-black/[0.04] rounded-xl' : 'border-b border-black/[0.04] hover:bg-black/[0.04]'}`}
        style={{ viewTransitionName: `guest-item-${guest.id}` }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('button') || target.closest('a') || target.closest('input')) return;
          if (hasMultipleSubmissions) onToggleExpand(guest.id);
        }}
      >
        <td className={`px-2 py-2 sticky left-0 z-10 ${isSelected ? 'bg-[#F5F2EB]' : 'bg-[#FFFCF5] group-hover:bg-[#F5F2EB]'}`}>
          <button
            type="button"
            className={`flex h-4 w-4 items-center justify-center rounded ${isSelected ? 'bg-black' : 'border border-black/20'}`}
            onClick={() => onToggleSelection(guest.id)}
            aria-label={isSelected ? `Deselect ${guest.name}` : `Select ${guest.name}`}
          >
            {isSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
          </button>
        </td>
        <td className={`px-3 py-1.5 sticky left-[36px] z-10 ${isSelected ? 'bg-[#F5F2EB]' : 'bg-[#FFFCF5] group-hover:bg-[#F5F2EB]'}`} style={{ viewTransitionName: `guest-name-${guest.id}`, boxShadow: '4px 0 8px -4px rgba(0,0,0,0.06)' }}>
          <GuestNameCell
            guestId={guest.id}
            name={guest.name}
            telephone={guest.telephone}
            contact={guest.contact}
            address={guest.address}
            editingField={editingFieldForGuest}
            onStartEditing={onStartEditing}
            onSave={onInlineEdit}
            onCancel={onCancelEditing}
          />
        </td>
        <td className="px-3 py-2 whitespace-nowrap" style={{ viewTransitionName: `guest-status-${guest.id}` }}>
          <StatusBadge
            status={guest.attendanceStatus}
            guestId={guest.id}
            onOpenDropdown={onOpenStatusDropdown}
            isDropdownOpen={statusDropdownGuestId === guest.id}
          />
        </td>
        <td className="px-3 py-2 whitespace-nowrap">
          <RsvpSubmissionCell
            submissions={guest.rsvpSubmissions}
            isExpanded={isExpanded}
            hasMultiple={!!hasMultipleSubmissions}
          />
        </td>
        <td className="px-3 py-2">
          <InlineTextCell
            value={guest.table || ''}
            guestId={guest.id}
            field="table"
            isEditing={editingFieldForGuest === 'table'}
            onStartEditing={onStartEditing}
            onSave={onInlineTableEdit}
            onCancel={onCancelEditing}
            className="whitespace-nowrap text-[11px] font-medium leading-[150%] tracking-[-0.02em] text-neutral-500"
          />
        </td>
        <td className="px-3 py-2" ref={menuButtonRef} style={{ viewTransitionName: `guest-menu-${guest.id}` }}>
          <MenuBadge
            menuName={guest.menu?.name}
            onClick={(e) => {
              e.stopPropagation();
              if (menuButtonRef.current) {
                const rect = menuButtonRef.current.getBoundingClientRect();
                onOpenMenuDropdown(guest.id, rect, guest.menuId, guest.menu?.name);
              }
            }}
          />
        </td>
        <td className="px-3 py-2">
          <InlineTextCell
            value={guest.infoText || ''}
            guestId={guest.id}
            field="infoText"
            isEditing={editingFieldForGuest === 'infoText'}
            onStartEditing={onStartEditing}
            onSave={onInlineEdit}
            onCancel={onCancelEditing}
            placeholder={t('actions.add_info')}
            className="whitespace-nowrap text-[11px] font-medium leading-[150%] tracking-[-0.02em] text-neutral-500"
          />
        </td>
        <td className="px-3 py-2">
          <CompanionsBadge
            childGuests={guest.children || []}
            plusOneName={guest.plusOneName}
            guestId={guest.id}
            isExpanded={companionsDropdownGuestId === guest.id}
            onToggle={(guestId, rect) => onOpenCompanionsDropdown(guestId, rect, guest.children || [], guest.plusOneName)}
          />
        </td>
        {visibleQuestions.map((question) => {
          const raw = guest.customAnswers?.[question.id] || '';
          let display = raw;
          if (raw.startsWith('[')) {
            try {
              const arr = JSON.parse(raw);
              if (Array.isArray(arr)) display = arr.join(', ');
            } catch { /* keep raw */ }
          }
          return (
            <td key={question.id} className="px-3 py-2">
              <span className="text-sm leading-[150%] tracking-[-0.02em] text-black truncate block max-w-[180px]" title={display}>
                {display || '—'}
              </span>
            </td>
          );
        })}
        <td className="px-2 py-1" style={{ viewTransitionName: `guest-actions-${guest.id}` }}>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <GuestRowActions
              guestId={guest.id}
              onDelete={() => onRequestDelete(guest.id)}
            />
          </div>
        </td>
      </tr>
      {isExpanded && hasMultipleSubmissions && guest.rsvpSubmissions?.slice(1).map((submission, idx) => (
        <tr
          key={`${guest.id}-history-${submission.id}`}
          className="bg-[#F6F2E9]/50 h-8"
        >
          <td className="px-2 py-1 sticky left-0 z-10 bg-[#FBF9F4]"></td>
          <td className="px-3 py-1 sticky left-[36px] z-10 bg-[#FBF9F4]" style={{ boxShadow: '4px 0 8px -4px rgba(0,0,0,0.06)' }}>
            <span className="text-xs text-neutral-400 whitespace-nowrap pl-6">
              {idx === 0 ? t('table.previous_responses') : ''}
            </span>
          </td>
          <td className="px-3 py-1 whitespace-nowrap">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
              submission.eventType === 'rsvp_accepted'
                ? 'bg-[#FAE19E] text-[#BA8100]'
                : 'bg-[#FFD7D8] text-[#CA390C]'
            }`}>
              {submission.eventType === 'rsvp_accepted' ? 'Oui' : 'Non'}
            </span>
          </td>
          <td className="px-3 py-1 whitespace-nowrap">
            <span className="text-xs text-neutral-500">
              {formatRsvpDateTime(submission.createdAt)}
            </span>
          </td>
          <td className="px-3 py-1"></td>
          <td className="px-3 py-1"></td>
          <td className="px-3 py-1"></td>
          <td className="px-3 py-1"></td>
          {visibleQuestions.map((question) => {
            const raw = submission.answers?.[question.id] || '';
            let display = raw;
            if (raw.startsWith('[')) {
              try {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) display = arr.join(', ');
              } catch { /* keep raw */ }
            }
            return (
              <td key={question.id} className="px-3 py-1">
                <span className="text-xs text-neutral-600 whitespace-nowrap" title={display}>
                  {display || '—'}
                </span>
              </td>
            );
          })}
          <td className="px-2 py-1"></td>
        </tr>
      ))}
    </Fragment>
  );
}

type GuestTableSkeletonProps = {
  visibleQuestions: CustomQuestion[];
};

export function GuestTableSkeleton({ visibleQuestions }: GuestTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: 10 }).map((_, index) => (
        <tr key={index} className="border-b border-black/[0.04]">
          <td className="px-2 py-2 sticky left-0 z-10 bg-[#FFFCF5]">
            <div className="h-4 w-4 rounded bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-1.5 sticky left-[36px] z-10 bg-[#FFFCF5]" style={{ boxShadow: '4px 0 8px -4px rgba(0,0,0,0.06)' }}>
            <div className="flex items-start gap-2">
              <div className="h-6 w-6 rounded-full bg-black/[0.04] animate-pulse shrink-0" />
              <div className="flex flex-col gap-1">
                <div className="h-4 w-24 rounded bg-black/[0.04] animate-pulse" />
                <div className="h-3 w-16 rounded bg-black/[0.04] animate-pulse" />
                <div className="h-3 w-20 rounded bg-black/[0.04] animate-pulse" />
              </div>
            </div>
          </td>
          <td className="px-3 py-2">
            <div className="h-5 w-12 rounded-full bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-2">
            <div className="h-4 w-16 rounded bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-2">
            <div className="h-5 w-16 rounded-full bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-2">
            <div className="h-5 w-20 rounded-full bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-2">
            <div className="h-5 w-12 rounded-full bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-2">
            <div className="h-5 w-10 rounded-full bg-black/[0.04] animate-pulse" />
          </td>
          {visibleQuestions.map((question) => (
            <td key={question.id} className="px-3 py-2">
              <div className="h-5 w-16 rounded bg-black/[0.04] animate-pulse" />
            </td>
          ))}
          <td className="px-2 py-2"></td>
        </tr>
      ))}
    </>
  );
}
