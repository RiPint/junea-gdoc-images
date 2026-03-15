'use client';

import { Fragment, useRef } from 'react';
import { GuestRowActions } from './guest-row-actions';
import { GuestNameCell } from './guest-name-cell';
import { InlineTextCell } from './inline-text-cell';
import {
  StatusBadge,
  MenuBadge,
  RsvpSubmissionCell,
  PreviousSubmissionsBadge,
} from './guest-table-cells';
import type { ExtendedGuest, CustomQuestion, RsvpSubmission } from '@/hooks/use-guests';

type GuestTableRowProps = {
  guest: ExtendedGuest;
  isSelected: boolean;
  isExpanded: boolean;
  visibleQuestions: CustomQuestion[];
  statusDropdownGuestId: string | null;
  submissionsDropdownGuestId: string | null;
  editingCell: { guestId: string; field: string } | null;
  menuDropdownGuestId: string | null;
  onToggleSelection: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onOpenStatusDropdown: (guestId: string, rect: DOMRect, status: string) => void;
  onOpenSubmissionsDropdown: (guestId: string, rect: DOMRect, submissions: RsvpSubmission[]) => void;
  onRequestDelete: (id: string) => void;
  onStartEditing: (guestId: string, field: string) => void;
  onCancelEditing: () => void;
  onInlineEdit: (guestId: string, field: string, value: string) => void;
  onInlineTableEdit: (guestId: string, field: string, value: string) => void;
  onInlineCustomAnswerEdit: (guestId: string, fieldId: string, value: string) => void;
  onOpenMenuDropdown: (guestId: string, rect: DOMRect, menuId: string | null, menuName: string | undefined) => void;
};

export function GuestTableRow({
  guest,
  isSelected,
  isExpanded,
  visibleQuestions,
  statusDropdownGuestId,
  submissionsDropdownGuestId,
  editingCell,
  menuDropdownGuestId,
  onToggleSelection,
  onToggleExpand,
  onOpenStatusDropdown,
  onOpenSubmissionsDropdown,
  onRequestDelete,
  onStartEditing,
  onCancelEditing,
  onInlineEdit,
  onInlineTableEdit,
  onInlineCustomAnswerEdit,
  onOpenMenuDropdown,
}: GuestTableRowProps) {
  const menuButtonRef = useRef<HTMLTableCellElement>(null);
  const hasCompanions = (guest.children && guest.children.length > 0) || !!guest.plusOneName?.trim();
  const editingFieldForGuest = editingCell?.guestId === guest.id ? editingCell.field : null;

  return (
    <Fragment>
      <tr
        className={`group h-10 transition-colors ${hasCompanions ? 'cursor-pointer' : ''} ${isSelected ? 'bg-black/[0.04] rounded-xl' : 'border-b border-black/[0.04] hover:bg-black/[0.04]'}`}
        style={{ viewTransitionName: `guest-item-${guest.id}` }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('button') || target.closest('a') || target.closest('input')) return;
          if (hasCompanions) onToggleExpand(guest.id);
        }}
      >
        <td className={`px-2 py-2 sticky left-0 z-10 ${isSelected ? 'bg-[#F5F2EB]' : 'bg-[#FFFCF5] group-hover:bg-[#F5F2EB]'}`}>
          <button
            type="button"
            className={`flex h-4 w-4 items-center justify-center rounded ${isSelected ? 'bg-black' : 'border border-black/20'}`}
            onClick={(e) => { e.stopPropagation(); onToggleSelection(guest.id); }}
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
          <RsvpSubmissionCell submissions={guest.rsvpSubmissions} />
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
        {visibleQuestions.map((question) => {
          const raw = guest.customAnswers?.[question.id] || '';
          let isArray = false;
          let display = raw;
          if (raw.startsWith('[')) {
            try {
              const arr = JSON.parse(raw);
              if (Array.isArray(arr)) {
                display = arr.join(', ');
                isArray = true;
              }
            } catch { /* keep raw */ }
          }
          const fieldKey = `custom_${question.id}`;
          return (
            <td key={question.id} className="px-3 py-2">
              {isArray ? (
                <span className="text-sm leading-[150%] tracking-[-0.02em] text-black truncate block max-w-[180px]" title={display}>
                  {display || '—'}
                </span>
              ) : (
                <InlineTextCell
                  value={display}
                  guestId={guest.id}
                  field={fieldKey}
                  isEditing={editingFieldForGuest === fieldKey}
                  onStartEditing={onStartEditing}
                  onSave={(guestId, _field, value) => onInlineCustomAnswerEdit(guestId, question.id, value)}
                  onCancel={onCancelEditing}
                  className="text-sm leading-[150%] tracking-[-0.02em] text-black max-w-[180px]"
                />
              )}
            </td>
          );
        })}
        <td className="px-3 py-2">
          <PreviousSubmissionsBadge
            submissions={guest.rsvpSubmissions}
            guestId={guest.id}
            onOpen={onOpenSubmissionsDropdown}
            isOpen={submissionsDropdownGuestId === guest.id}
          />
        </td>
        <td className="px-2 py-1" style={{ viewTransitionName: `guest-actions-${guest.id}` }}>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <GuestRowActions
              guestId={guest.id}
              onDelete={() => onRequestDelete(guest.id)}
            />
          </div>
        </td>
      </tr>
      {isExpanded && hasCompanions && (
        <>
          {guest.plusOneName?.trim() && (
            <tr className="bg-[#F6F2E9]/50 h-8">
              <td className="px-2 py-1 sticky left-0 z-10 bg-[#FBF9F4]"></td>
              <td className="px-3 py-1 sticky left-[36px] z-10 bg-[#FBF9F4]" style={{ boxShadow: '4px 0 8px -4px rgba(0,0,0,0.06)' }}>
                <span className="text-xs text-neutral-600 whitespace-nowrap pl-6 font-medium">
                  {guest.plusOneName}
                </span>
                <span className="ml-2 text-[10px] text-neutral-400">+1</span>
              </td>
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1"></td>
              {visibleQuestions.map((q) => <td key={q.id} className="px-3 py-1"></td>)}
              <td className="px-3 py-1"></td>
              <td className="px-2 py-1"></td>
            </tr>
          )}
          {(guest.children || []).map((child) => (
            <tr key={`${guest.id}-child-${child.id}`} className="bg-[#F6F2E9]/50 h-8">
              <td className="px-2 py-1 sticky left-0 z-10 bg-[#FBF9F4]"></td>
              <td className="px-3 py-1 sticky left-[36px] z-10 bg-[#FBF9F4]" style={{ boxShadow: '4px 0 8px -4px rgba(0,0,0,0.06)' }}>
                <span className="text-xs text-neutral-600 whitespace-nowrap pl-6 font-medium">
                  {child.name}
                </span>
                {child.age != null && (
                  <span className="ml-2 text-[10px] text-neutral-400">{child.age} ans</span>
                )}
              </td>
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1"></td>
              <td className="px-3 py-1 whitespace-nowrap">
                {child.menuName ? (
                  <span className="inline-flex items-center rounded-full bg-[#FAE19E] px-2.5 py-0.5 text-[10px] font-medium text-[#BA8100]">
                    {child.menuName}
                  </span>
                ) : (
                  <span className="text-[10px] text-neutral-400 italic">Pas de menu</span>
                )}
              </td>
              {visibleQuestions.map((q) => <td key={q.id} className="px-3 py-1"></td>)}
              <td className="px-3 py-1"></td>
              <td className="px-2 py-1"></td>
            </tr>
          ))}
        </>
      )}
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
          {visibleQuestions.map((question) => (
            <td key={question.id} className="px-3 py-2">
              <div className="h-5 w-16 rounded bg-black/[0.04] animate-pulse" />
            </td>
          ))}
          <td className="px-3 py-2">
            <div className="h-5 w-12 rounded-full bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-2 py-2"></td>
        </tr>
      ))}
    </>
  );
}
