'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { GuestRowActions } from './guest-row-actions';
import {
  StatusBadge,
  MenuBadge,
  InfoBadge,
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
  onToggleSelection: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onOpenStatusDropdown: (guestId: string, rect: DOMRect, status: string) => void;
  onOpenCompanionsDropdown: (guestId: string, rect: DOMRect, children: ChildGuest[], plusOneName: string | null) => void;
  onRequestDelete: (id: string) => void;
  buildHref: (path: string) => string;
};

export function GuestTableRow({
  guest,
  isSelected,
  isExpanded,
  visibleQuestions,
  statusDropdownGuestId,
  companionsDropdownGuestId,
  onToggleSelection,
  onToggleExpand,
  onOpenStatusDropdown,
  onOpenCompanionsDropdown,
  onRequestDelete,
  buildHref,
}: GuestTableRowProps) {
  const t = useTranslations('guests');
  const hasMultipleSubmissions = guest.rsvpSubmissions && guest.rsvpSubmissions.length > 1;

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
        <td className="px-2 py-2">
          <button
            type="button"
            className={`flex h-4 w-4 items-center justify-center rounded ${isSelected ? 'bg-black' : 'border border-black/20'}`}
            onClick={() => onToggleSelection(guest.id)}
            aria-label={isSelected ? `Deselect ${guest.name}` : `Select ${guest.name}`}
          >
            {isSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
          </button>
        </td>
        <td className="px-3 py-1.5" style={{ viewTransitionName: `guest-name-${guest.id}` }}>
          <div className="flex items-start gap-2">
            <div className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-black/[0.04] flex items-center justify-center overflow-hidden">
              <span className="text-[10px] font-medium text-neutral-600">
                {(guest.name || '?').charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-black truncate block">
                {guest.name || t('table.unknown_guest')}
              </span>
              {guest.telephone && (
                <span className="text-[11px] leading-[140%] text-neutral-400 truncate block">
                  {guest.telephone}
                </span>
              )}
              {guest.address && (
                <span className="text-[11px] leading-[140%] text-neutral-400 truncate block">
                  {guest.address}
                </span>
              )}
            </div>
          </div>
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
          {guest.table && (
            <span className="whitespace-nowrap inline-flex items-center rounded-full bg-[#F6F2E9] px-2 py-[1.26px] text-[11px] font-medium leading-[150%] tracking-[-0.02em] text-neutral-500">
              {guest.table}
            </span>
          )}
        </td>
        <td className="px-3 py-2" style={{ viewTransitionName: `guest-menu-${guest.id}` }}>
          <MenuBadge menuName={guest.menu?.name} />
        </td>
        <td className="px-3 py-2">
          <div className="flex flex-wrap gap-1">
            <InfoBadge label={guest.category?.name} />
          </div>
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
        {visibleQuestions.map((question) => (
          <td key={question.id} className="px-3 py-2">
            <span className="text-sm leading-[150%] tracking-[-0.02em] text-black truncate block max-w-[180px]" title={guest.customAnswers?.[question.id] || ''}>
              {guest.customAnswers?.[question.id] || '—'}
            </span>
          </td>
        ))}
        <td className="px-2 py-1" style={{ viewTransitionName: `guest-actions-${guest.id}` }}>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <GuestRowActions
              guestId={guest.id}
              buildHref={buildHref}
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
          <td className="px-2 py-1"></td>
          <td className="px-3 py-1">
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
          {visibleQuestions.map((question) => (
            <td key={question.id} className="px-3 py-1">
              <span className="text-xs text-neutral-600 whitespace-nowrap" title={submission.answers?.[question.id] || ''}>
                {submission.answers?.[question.id] || '—'}
              </span>
            </td>
          ))}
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
          <td className="px-2 py-2">
            <div className="h-4 w-4 rounded bg-black/[0.04] animate-pulse" />
          </td>
          <td className="px-3 py-1.5">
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
