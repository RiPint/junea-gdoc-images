'use client';

import { useRef } from 'react';
import type { GuestSortKey, GuestSortConfig, RsvpSubmission } from '@/hooks/use-guests';

export const STATUS_OPTIONS = [
  { value: 'rsvp_accepted', label: 'Oui', style: 'bg-[#FAE19E] text-[#BA8100]' },
  { value: 'rsvp_declined', label: 'Non', style: 'bg-[#FFD7D8] text-[#CA390C]' },
  { value: 'created', label: 'En attente', style: 'bg-[#CDEDFF] text-[#428FE3]' },
] as const;

type StatusBadgeProps = {
  status: string;
  guestId: string;
  onOpenDropdown: (guestId: string, buttonRect: DOMRect, currentStatus: string) => void;
  isDropdownOpen: boolean;
};

export function StatusBadge({ status, guestId, onOpenDropdown, isDropdownOpen }: StatusBadgeProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const option = STATUS_OPTIONS.find(o => o.value === status) || STATUS_OPTIONS[2];

  return (
    <button
      ref={buttonRef}
      type="button"
      data-status-dropdown
      onClick={(e) => {
        e.stopPropagation();
        if (buttonRef.current) {
          onOpenDropdown(guestId, buttonRef.current.getBoundingClientRect(), status);
        }
      }}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-medium transition-all hover:opacity-80 ${option.style}`}
      title="Modifier le statut"
    >
      {option.label}
      <span className={`material-symbols-outlined text-[12px] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}>
        expand_more
      </span>
    </button>
  );
}

type MenuBadgeProps = {
  menuName?: string;
  onClick?: (e: React.MouseEvent) => void;
};

export function MenuBadge({ menuName, onClick }: MenuBadgeProps) {
  if (!menuName && !onClick) return null;

  const style = 'bg-[#FAE19E] text-[#BA8100]';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80 ${menuName ? style : 'text-black/30'} cursor-pointer`}
      >
        {menuName || '—'}
        <span className="material-symbols-outlined text-[12px]">expand_more</span>
      </button>
    );
  }

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium ${style}`}>
      {menuName}
    </span>
  );
}

type PreviousSubmissionsBadgeProps = {
  submissions?: RsvpSubmission[];
  guestId: string;
  onOpen: (guestId: string, buttonRect: DOMRect, submissions: RsvpSubmission[]) => void;
  isOpen: boolean;
};

export function PreviousSubmissionsBadge({ submissions, guestId, onOpen, isOpen }: PreviousSubmissionsBadgeProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const previousSubmissions = submissions && submissions.length > 1 ? submissions.slice(1) : [];

  if (previousSubmissions.length === 0) {
    return <span className="text-sm text-black/30">—</span>;
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      data-submissions-dropdown
      onClick={(e) => {
        e.stopPropagation();
        onOpen(guestId, buttonRef.current!.getBoundingClientRect(), previousSubmissions);
      }}
      className="inline-flex items-center gap-1 rounded-full bg-[#F3EAFF] px-2.5 py-0.5 text-[11px] font-medium text-[#7C3AED] hover:bg-[#E8D5FF] transition-colors"
      title="Voir les réponses précédentes"
    >
      <span>{previousSubmissions.length} rép.</span>
      <span className={`material-symbols-outlined text-[12px] transition-transform ${isOpen ? 'rotate-180' : ''}`}>
        expand_more
      </span>
    </button>
  );
}

export function SortIcon({ columnKey, sortConfig }: { columnKey: GuestSortKey; sortConfig: GuestSortConfig }) {
  if (sortConfig?.key !== columnKey) return null;
  return (
    <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
      {sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
    </span>
  );
}

export function formatRsvpDate(dateStr: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export function formatRsvpDateTime(dateStr: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

export function RsvpSubmissionCell({ submissions }: { submissions?: RsvpSubmission[] }) {
  if (!submissions || submissions.length === 0) {
    return <span className="text-sm text-black/30">—</span>;
  }

  return (
    <span className="text-sm text-black/70">
      {formatRsvpDate(submissions[0].createdAt)}
    </span>
  );
}
