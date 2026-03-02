'use client';

import { useRef } from 'react';
import type { GuestSortKey, GuestSortConfig, RsvpSubmission, ChildGuest } from '@/hooks/use-guests';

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

  let style = 'bg-[#FAE19E] text-[#BA8100]';
  if (menuName) {
    const normalized = menuName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    if (normalized.includes('viande') || normalized.includes('meat')) {
      style = 'bg-[#FFD7D8] text-[#FF450D]';
    } else if (normalized.includes('poisson') || normalized.includes('fish')) {
      style = 'bg-[#CDEDFF] text-[#428FE3]';
    } else if (normalized.includes('vegetarien') || normalized.includes('vegan')) {
      style = 'bg-[#FAE19E] text-[#BA8100]';
    }
  }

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

export function InfoBadge({ label }: { label?: string }) {
  if (!label) return null;

  let style = 'bg-[#CDEDFF] text-[#428FE3]';
  if (label === 'Brunch') style = 'bg-[#CDEDFF] text-[#428FE3]';
  if (label === 'Logement') style = 'bg-[#FAE19E] text-[#BA8100]';
  if (label === 'Allergie') style = 'bg-[#FFD7D8] text-[#FF450D]';

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium ${style}`}>
      {label}
    </span>
  );
}

type CompanionsBadgeProps = {
  childGuests: ChildGuest[];
  plusOneName: string | null;
  guestId: string;
  onToggle: (guestId: string, buttonRect: DOMRect) => void;
  isExpanded: boolean;
};

export function CompanionsBadge({ childGuests, plusOneName, guestId, onToggle, isExpanded }: CompanionsBadgeProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hasChildren = childGuests && childGuests.length > 0;
  const hasPlusOne = !!plusOneName?.trim();
  const hasCompanions = hasChildren || hasPlusOne;

  if (!hasCompanions) {
    return <span className="text-sm text-black/30">—</span>;
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      data-companions-dropdown
      onClick={(e) => {
        e.stopPropagation();
        if (buttonRef.current) {
          onToggle(guestId, buttonRef.current.getBoundingClientRect());
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4FF] px-2.5 py-0.5 text-[11px] font-medium text-[#428FE3] hover:bg-[#D0EAFF] transition-colors"
      title="Voir la famille"
    >
      {hasPlusOne && (
        <span className="flex items-center gap-0.5">
          <span>💑</span>
          <span className="text-[10px]">+1</span>
        </span>
      )}
      {hasChildren && (
        <span className="flex items-center gap-0.5">
          <span>👶</span>
          <span>{childGuests.length}</span>
        </span>
      )}
      <span className={`material-symbols-outlined text-[12px] transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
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

type RsvpSubmissionCellProps = {
  submissions?: RsvpSubmission[];
  isExpanded: boolean;
  hasMultiple: boolean;
};

export function RsvpSubmissionCell({ submissions, isExpanded, hasMultiple }: RsvpSubmissionCellProps) {
  if (!submissions || submissions.length === 0) {
    return <span className="text-sm text-black/30">—</span>;
  }

  const latestSubmission = submissions[0];

  return (
    <span className="inline-flex items-center gap-1 text-sm text-black/70">
      {hasMultiple && (
        <span className={`material-symbols-outlined text-[14px] transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
          chevron_right
        </span>
      )}
      <span>{formatRsvpDate(latestSubmission.createdAt)}</span>
      {hasMultiple && (
        <span className="text-[10px] text-black/40">({submissions.length})</span>
      )}
    </span>
  );
}
