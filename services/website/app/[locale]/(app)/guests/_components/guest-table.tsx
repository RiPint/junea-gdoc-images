'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useRef, useMemo, useCallback, Fragment } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, usePathname } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { GuestRowActions } from './guest-row-actions';
import {
  useGuestsList,
  useOptimisticGuestUpdate,
  useInvalidateGuests,
  parseGuestSortFromParams,
  parseGuestFiltersFromParams,
  sortGuests,
  type ExtendedGuest,
  type GuestSortKey,
  type GuestSortConfig,
  type CustomQuestion,
  type RsvpSubmission,
  type ChildGuest,
} from '@/hooks/use-guests';
import { deleteGuest, updateGuest } from '@actions/guests';

// Status options for the dropdown
const STATUS_OPTIONS = [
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

function StatusBadge({ status, guestId, onOpenDropdown, isDropdownOpen }: StatusBadgeProps) {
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

function MenuBadge({ menuName }: { menuName?: string }) {
  if (!menuName) return null;

  let style = 'bg-[#FAE19E] text-[#BA8100]';
  const normalized = menuName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  if (normalized.includes('viande') || normalized.includes('meat')) {
    style = 'bg-[#FFD7D8] text-[#FF450D]';
  } else if (normalized.includes('poisson') || normalized.includes('fish')) {
    style = 'bg-[#CDEDFF] text-[#428FE3]';
  } else if (normalized.includes('vegetarien') || normalized.includes('vegan')) {
    style = 'bg-[#FAE19E] text-[#BA8100]';
  }

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium ${style}`}>
      {menuName}
    </span>
  );
}

function InfoBadge({ label }: { label?: string }) {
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

function CompanionsBadge({ childGuests, plusOneName, guestId, onToggle, isExpanded }: CompanionsBadgeProps) {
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

function SortIcon({ columnKey, sortConfig }: { columnKey: GuestSortKey; sortConfig: GuestSortConfig }) {
  if (sortConfig?.key !== columnKey) return null;
  return (
    <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
      {sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
    </span>
  );
}

function formatRsvpDate(dateStr: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
}

function formatRsvpDateTime(dateStr: string) {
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

function RsvpSubmissionCell({ submissions, isExpanded, hasMultiple }: RsvpSubmissionCellProps) {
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

export function GuestTable() {
  const t = useTranslations('guests');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL-derived state (sort and filters)
  const sortConfig = useMemo(() => parseGuestSortFromParams(searchParams), [searchParams]);
  const activeFilters = useMemo(() => parseGuestFiltersFromParams(searchParams), [searchParams]);
  const searchQuery = searchParams.get('q') || '';

  // Local UI state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterPosition, setFilterPosition] = useState({ top: 0, left: 0 });
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [columnPosition, setColumnPosition] = useState({ top: 0, left: 0 });
  const [visibleQuestionIds, setVisibleQuestionIds] = useState<Set<string> | null>(null); // null = show all
  const [expandedGuestIds, setExpandedGuestIds] = useState<Set<string>>(new Set());
  const [companionsDropdown, setCompanionsDropdown] = useState<{ guestId: string; position: { top: number; left: number }; children: ChildGuest[]; plusOneName: string | null } | null>(null);
  const [statusDropdown, setStatusDropdown] = useState<{ guestId: string; position: { top: number; left: number }; currentStatus: string } | null>(null);
  const [statusSearch, setStatusSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  
  const companionsDropdownRef = useRef<HTMLDivElement>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const columnButtonRef = useRef<HTMLButtonElement>(null);
  const columnDropdownRef = useRef<HTMLDivElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  // Helper to build hrefs that preserve search params
  const buildHref = useCallback((path: string) => {
    const params = searchParams.toString();
    return params ? `${path}?${params}` : path;
  }, [searchParams]);

  // React Query hooks - fetch all data, sort/filter client-side
  const { data, isLoading } = useGuestsList();
  const { removeGuest: optimisticRemoveGuest } = useOptimisticGuestUpdate();
  const { invalidateAll } = useInvalidateGuests();
  
  // Custom questions from RSVP form - wrapped in useMemo to prevent dependency changes
  const customQuestions = useMemo(() => data?.customQuestions ?? [], [data?.customQuestions]);

  // Client-side filtering
  const filteredGuests = useMemo(() => {
    let result = data?.data ?? [];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((guest) =>
        guest.name?.toLowerCase().includes(query) ||
        guest.address?.toLowerCase().includes(query) ||
        guest.menu?.name?.toLowerCase().includes(query) ||
        guest.category?.name?.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (activeFilters.status.length > 0) {
      result = result.filter((guest) => activeFilters.status.includes(guest.attendanceStatus));
    }

    // Apply menu filter
    if (activeFilters.menu.length > 0) {
      result = result.filter((guest) => guest.menu?.name && activeFilters.menu.includes(guest.menu.name));
    }

    return result;
  }, [data?.data, searchQuery, activeFilters]);

  // Client-side sorting
  const guests = useMemo(() => sortGuests(filteredGuests, sortConfig), [filteredGuests, sortConfig]);

  const updateFilterPosition = useCallback(() => {
    if (filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setFilterPosition({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, []);

  const updateColumnPosition = useCallback(() => {
    if (columnButtonRef.current) {
      const rect = columnButtonRef.current.getBoundingClientRect();
      setColumnPosition({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, []);

  useEffect(() => {
    if (showFilterModal) {
      updateFilterPosition();
      window.addEventListener('scroll', updateFilterPosition, true);
      window.addEventListener('resize', updateFilterPosition);
    }
    return () => {
      window.removeEventListener('scroll', updateFilterPosition, true);
      window.removeEventListener('resize', updateFilterPosition);
    };
  }, [showFilterModal, updateFilterPosition]);

  useEffect(() => {
    if (showColumnModal) {
      updateColumnPosition();
      window.addEventListener('scroll', updateColumnPosition, true);
      window.addEventListener('resize', updateColumnPosition);
    }
    return () => {
      window.removeEventListener('scroll', updateColumnPosition, true);
      window.removeEventListener('resize', updateColumnPosition);
    };
  }, [showColumnModal, updateColumnPosition]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        filterButtonRef.current &&
        !filterButtonRef.current.contains(target) &&
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(target)
      ) {
        setShowFilterModal(false);
      }
      if (
        columnButtonRef.current &&
        !columnButtonRef.current.contains(target) &&
        columnDropdownRef.current &&
        !columnDropdownRef.current.contains(target)
      ) {
        setShowColumnModal(false);
      }
      if (
        deleteDialogRef.current &&
        !deleteDialogRef.current.contains(target)
      ) {
        setDeleteConfirmId(null);
      }
    }

    if (showFilterModal || showColumnModal || deleteConfirmId !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilterModal, showColumnModal, deleteConfirmId]);

  // Close companions dropdown when clicking outside
  useEffect(() => {
    if (!companionsDropdown) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      // Check if click is outside the dropdown and the trigger button
      if (
        companionsDropdownRef.current &&
        !companionsDropdownRef.current.contains(target) &&
        !target.closest('[data-companions-dropdown]')
      ) {
        setCompanionsDropdown(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [companionsDropdown]);

  // Close status dropdown when clicking outside
  useEffect(() => {
    if (!statusDropdown) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(target) &&
        !target.closest('[data-status-dropdown]')
      ) {
        setStatusDropdown(null);
        setStatusSearch('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [statusDropdown]);

  const handleFilterChange = useCallback((type: 'status' | 'menu', value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = activeFilters[type];
    const next = current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value];

    if (next.length > 0) {
      params.set(type, next.join(','));
    } else {
      params.delete(type);
    }
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, activeFilters, router, pathname]);

  const clearAllFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('status');
    params.delete('menu');
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  const activeFilterCount = activeFilters.status.length + activeFilters.menu.length;

  const handleSearch = useCallback((value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('q', value);
    } else {
      params.delete('q');
    }
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  const clearSearch = useCallback(() => {
    handleSearch('');
  }, [handleSearch]);

  // null = all visible, Set = specific selection
  const isQuestionVisible = useCallback((questionId: string) => {
    return visibleQuestionIds === null || visibleQuestionIds.has(questionId);
  }, [visibleQuestionIds]);

  const toggleQuestionColumn = useCallback((questionId: string) => {
    setVisibleQuestionIds(prev => {
      // If null (all visible), create a set with all except this one
      if (prev === null) {
        const allIds = new Set(customQuestions.map(q => q.id));
        allIds.delete(questionId);
        return allIds;
      }
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, [customQuestions]);

  const visibleQuestions = useMemo(() => {
    // null means all visible
    if (visibleQuestionIds === null) return customQuestions;
    return customQuestions.filter(q => visibleQuestionIds.has(q.id));
  }, [customQuestions, visibleQuestionIds]);

  const toggleGuestExpand = useCallback((guestId: string) => {
    setExpandedGuestIds(prev => {
      const next = new Set(prev);
      if (next.has(guestId)) {
        next.delete(guestId);
      } else {
        next.add(guestId);
      }
      return next;
    });
  }, []);

  const toggleCompanionsDropdown = useCallback((guestId: string, buttonRect: DOMRect, children: ChildGuest[], plusOneName: string | null) => {
    if (companionsDropdown?.guestId === guestId) {
      setCompanionsDropdown(null);
    } else {
      setCompanionsDropdown({
        guestId,
        position: {
          top: buttonRect.bottom + 8,
          left: buttonRect.left,
        },
        children,
        plusOneName,
      });
    }
  }, [companionsDropdown]);

  const toggleStatusDropdown = useCallback((guestId: string, buttonRect: DOMRect, currentStatus: string) => {
    if (statusDropdown?.guestId === guestId) {
      setStatusDropdown(null);
      setStatusSearch('');
    } else {
      setStatusDropdown({
        guestId,
        position: {
          top: buttonRect.bottom + 8,
          left: buttonRect.left,
        },
        currentStatus,
      });
      setStatusSearch('');
    }
  }, [statusDropdown]);

  const handleStatusChange = useCallback(async (guestId: string, newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      await updateGuest(guestId, { attendanceStatus: newStatus as "created" | "rsvp_accepted" | "rsvp_declined" });
      invalidateAll();
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsUpdatingStatus(false);
      setStatusDropdown(null);
      setStatusSearch('');
    }
  }, [invalidateAll]);

  const isAllSelected = guests.length > 0 && guests.every(g => selectedIds.has(g.id));

  const toggleAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(guests.map(g => g.id)));
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSort = useCallback((key: GuestSortKey) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentKey = params.get('sort');
    const currentOrder = params.get('order');

    if (currentKey === key) {
      if (currentOrder === 'asc') {
        params.set('order', 'desc');
      } else {
        // Remove sort params to go back to default
        params.delete('sort');
        params.delete('order');
      }
    } else {
      params.set('sort', key);
      params.set('order', 'asc');
    }

    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  async function handleDelete(guestId: string) {
    setIsDeleting(true);

    // Optimistic update - instantly remove from UI
    optimisticRemoveGuest(guestId);
    setDeleteConfirmId(null);

    try {
      await deleteGuest(guestId);
      // Sync with server
      invalidateAll();
    } catch (error) {
      console.error('Error deleting guest:', error);
      // On error, invalidate to restore correct state
      invalidateAll();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-5 flex flex-col gap-3" style={{ viewTransitionName: "guest-table" }}>
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F6F2E9] p-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              ref={filterButtonRef}
              type="button"
              className={`flex h-7 w-7 items-center justify-center rounded-2xl transition-colors relative ${showFilterModal || activeFilterCount > 0 ? 'bg-black text-white' : 'hover:bg-white/80 text-black'}`}
              onClick={() => setShowFilterModal(!showFilterModal)}
              title="Filter"
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              {activeFilterCount > 0 && !showFilterModal && (
                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#CA390C] border border-white" />
              )}
            </button>
            {customQuestions.length > 0 && (
              <button
                ref={columnButtonRef}
                type="button"
                className={`flex h-7 items-center gap-1.5 px-2 rounded-2xl transition-colors relative ${showColumnModal ? 'bg-black text-white' : 'hover:bg-white/80 text-black'}`}
                onClick={() => setShowColumnModal(!showColumnModal)}
                title={t('actions.columns')}
              >
                <span className="material-symbols-outlined text-[16px]">view_column</span>
                <span className="text-xs font-medium">{t('actions.columns')}</span>
                <span className="text-xs opacity-70">({visibleQuestions.length})</span>
              </button>
            )}
          </div>
          
          <div className="relative">
            <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-black/20">search</span>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={t('actions.search')} 
              className="h-[29px] rounded-2xl border border-black/10 bg-white/80 pl-8 pr-7 text-sm text-black placeholder-black/20 focus:outline-none focus:border-black/20 w-[160px]"
            />
            {searchQuery && (
              <button 
                type="button"
                onClick={clearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/60"
              >
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm table-fixed">
            <thead>
              <tr className="border-b border-black/20">
                <th className="w-8 px-2 py-2 font-normal">
                  <button 
                    type="button"
                    className={`flex h-4 w-4 items-center justify-center rounded ${isAllSelected ? 'bg-black' : 'border border-black/20'}`}
                    onClick={toggleAll}
                    aria-label={isAllSelected ? 'Deselect all' : 'Select all'}
                  >
                    {isAllSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                  </button>
                </th>
                <th className="w-[168px] font-normal text-xs text-black/40 p-0">
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => handleSort('name')}>
                    {t('table.name')}
                    <SortIcon columnKey="name" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[88px] max-w-[240px] font-normal text-xs text-black/40 p-0">
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => handleSort('attendanceStatus')}>
                    {t('table.attendance')}
                    <SortIcon columnKey="attendanceStatus" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[80px] max-w-[140px] font-normal text-xs text-black/40 px-3 py-2">
                  {t('table.rsvp')}
                </th>
                <th className="min-w-[88px] max-w-[240px] font-normal text-xs text-black/40 p-0">
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => handleSort('menu')}>
                    {t('table.menu')}
                    <SortIcon columnKey="menu" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[88px] max-w-[400px] font-normal text-xs text-black/40 p-0">
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => handleSort('address')}>
                    {t('table.address')}
                    <SortIcon columnKey="address" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="w-[168px] font-normal text-xs text-black/40 p-0">
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => handleSort('category')}>
                    {t('table.infos')}
                    <SortIcon columnKey="category" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[80px] max-w-[220px] font-normal text-xs text-black/40 p-0">
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => handleSort('table')}>
                    {t('table.table')}
                    <SortIcon columnKey="table" sortConfig={sortConfig} />
                  </button>
                </th>
                <th className="min-w-[120px] font-normal text-xs text-black/40 px-3 py-2">
                  {t('table.family')}
                </th>
                {visibleQuestions.map((question) => (
                  <th key={question.id} className="min-w-[100px] max-w-[200px] font-normal text-xs text-black/40 px-3 py-2">
                    <span className="truncate block" title={question.label}>{question.label}</span>
                  </th>
                ))}
                <th className="w-11 px-2 py-2 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, index) => (
                  <tr key={index} className="border-b border-black/[0.04] h-10">
                    <td className="px-2 py-2">
                      <div className="h-4 w-4 rounded bg-black/[0.04] animate-pulse" />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-black/[0.04] animate-pulse" />
                        <div className="h-4 w-20 rounded bg-black/[0.04] animate-pulse" />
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
                      <div className="h-5 w-28 rounded bg-black/[0.04] animate-pulse" />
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
                ))
              ) : guests.map((guest) => {
                const isSelected = selectedIds.has(guest.id);
                const isExpanded = expandedGuestIds.has(guest.id);
                const hasMultipleSubmissions = guest.rsvpSubmissions && guest.rsvpSubmissions.length > 1;
                const totalColumns = 9 + visibleQuestions.length + 1; // 9 base columns (including children) + custom questions + actions
                
                return (
                <Fragment key={guest.id}>
                  <tr
                    className={`group h-10 transition-colors ${hasMultipleSubmissions ? 'cursor-pointer' : ''} ${isSelected ? 'bg-black/[0.04] rounded-xl' : 'border-b border-black/[0.04] hover:bg-black/[0.04]'}`}
                    style={{ viewTransitionName: `guest-item-${guest.id}` }}
                    onClick={(e) => {
                      // Don't toggle if clicking on buttons/links/inputs
                      const target = e.target as HTMLElement;
                      if (target.closest('button') || target.closest('a') || target.closest('input')) return;
                      if (hasMultipleSubmissions) toggleGuestExpand(guest.id);
                    }}
                  >
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        className={`flex h-4 w-4 items-center justify-center rounded ${isSelected ? 'bg-black' : 'border border-black/20'}`}
                        onClick={() => toggleSelection(guest.id)}
                        aria-label={isSelected ? `Deselect ${guest.name}` : `Select ${guest.name}`}
                      >
                        {isSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                      </button>
                    </td>
                    <td className="px-3 py-2" style={{ viewTransitionName: `guest-name-${guest.id}` }}>
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-black/[0.04] flex items-center justify-center overflow-hidden">
                          <span className="text-[10px] font-medium text-neutral-600">
                            {(guest.name || '?').charAt(0)}
                          </span>
                        </div>
                        <span className="text-sm font-medium leading-[150%] tracking-[-0.02em] text-black truncate">
                          {guest.name || t('table.unknown_guest')}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap" style={{ viewTransitionName: `guest-status-${guest.id}` }}>
                      <StatusBadge
                        status={guest.attendanceStatus}
                        guestId={guest.id}
                        onOpenDropdown={toggleStatusDropdown}
                        isDropdownOpen={statusDropdown?.guestId === guest.id}
                      />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <RsvpSubmissionCell 
                        submissions={guest.rsvpSubmissions} 
                        isExpanded={isExpanded}
                        hasMultiple={!!hasMultipleSubmissions}
                      />
                    </td>
                    <td className="px-3 py-2" style={{ viewTransitionName: `guest-menu-${guest.id}` }}>
                      <MenuBadge menuName={guest.menu?.name} />
                    </td>
                    <td className="px-3 py-2">
                      <span className="text-sm leading-[150%] tracking-[-0.02em] text-black truncate">
                        {guest.address || '-'}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        <InfoBadge label={guest.category?.name} />
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      {guest.table && (
                        <span className="whitespace-nowrap inline-flex items-center rounded-full bg-[#F6F2E9] px-2 py-[1.26px] text-[11px] font-medium leading-[150%] tracking-[-0.02em] text-neutral-500">
                          {guest.table}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <CompanionsBadge
                        childGuests={guest.children || []}
                        plusOneName={guest.plusOneName}
                        guestId={guest.id}
                        isExpanded={companionsDropdown?.guestId === guest.id}
                        onToggle={(guestId, rect) => toggleCompanionsDropdown(guestId, rect, guest.children || [], guest.plusOneName)}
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
                          onDelete={() => setDeleteConfirmId(guest.id)}
                        />
                      </div>
                    </td>
                  </tr>
                  {/* RSVP History Sub-rows */}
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
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filter Dropdown Portal */}
      {showFilterModal && createPortal(
        <div
          ref={filterDropdownRef}
          className="fixed z-[9999] w-64 rounded-xl border border-[#E5DFD1] bg-white p-4 shadow-xlarge"
          style={{ top: filterPosition.top, left: filterPosition.left }}
        >
          <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD1] pb-2">
            <h3 className="text-sm font-semibold text-neutral-900">{t('actions.filter')}</h3>
            <button type="button" onClick={() => setShowFilterModal(false)} className="text-neutral-400 hover:text-neutral-600">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-medium text-neutral-500 uppercase tracking-wider">{t('table.attendance')}</label>
              <div className="space-y-2">
                {[
                  { value: 'rsvp_accepted', label: 'Oui' },
                  { value: 'rsvp_declined', label: 'Non' },
                  { value: 'created', label: 'En attente' }
                ].map((option) => (
                  <label key={option.value} className="flex items-center gap-2 group">
                    <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      activeFilters.status.includes(option.value) 
                        ? 'bg-neutral-900 border-neutral-900' 
                        : 'border-neutral-300 bg-white group-hover:border-neutral-400'
                    }`}>
                      {activeFilters.status.includes(option.value) && (
                        <span className="material-symbols-outlined text-[12px] text-white">check</span>
                      )}
                    </div>
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={activeFilters.status.includes(option.value)}
                      onChange={() => handleFilterChange('status', option.value)}
                    />
                    <span className="text-sm text-neutral-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-neutral-500 uppercase tracking-wider">{t('table.menu')}</label>
              <div className="space-y-2">
                {['Viande', 'Poisson', 'Végétarien', 'Vegan'].map((menu) => (
                  <label key={menu} className="flex items-center gap-2 group">
                    <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      activeFilters.menu.includes(menu) 
                        ? 'bg-neutral-900 border-neutral-900' 
                        : 'border-neutral-300 bg-white group-hover:border-neutral-400'
                    }`}>
                      {activeFilters.menu.includes(menu) && (
                        <span className="material-symbols-outlined text-[12px] text-white">check</span>
                      )}
                    </div>
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={activeFilters.menu.includes(menu)}
                      onChange={() => handleFilterChange('menu', menu)}
                    />
                    <span className="text-sm text-neutral-700">{menu}</span>
                  </label>
                ))}
              </div>
            </div>

            {(activeFilters.status.length > 0 || activeFilters.menu.length > 0) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="w-full mt-2 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
              >
                {t('actions.clear_filters')}
              </button>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Column Selector Dropdown Portal */}
      {showColumnModal && createPortal(
        <div
          ref={columnDropdownRef}
          className="fixed z-[9999] w-64 rounded-xl border border-[#E5DFD1] bg-white p-4 shadow-xlarge"
          style={{ top: columnPosition.top, left: columnPosition.left }}
        >
          <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD1] pb-2">
            <h3 className="text-sm font-semibold text-neutral-900">{t('actions.columns')}</h3>
            <button type="button" onClick={() => setShowColumnModal(false)} className="text-neutral-400 hover:text-neutral-600">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {customQuestions.length === 0 ? (
              <p className="text-sm text-neutral-500 py-2">{t('actions.no_questions')}</p>
            ) : (
              customQuestions.map((question) => (
                <label key={question.id} className="flex items-center gap-2 group cursor-pointer">
                  <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                    isQuestionVisible(question.id) 
                      ? 'bg-neutral-900 border-neutral-900' 
                      : 'border-neutral-300 bg-white group-hover:border-neutral-400'
                  }`}>
                    {isQuestionVisible(question.id) && (
                      <span className="material-symbols-outlined text-[12px] text-white">check</span>
                    )}
                  </div>
                  <input 
                    type="checkbox" 
                    className="sr-only"
                    checked={isQuestionVisible(question.id)}
                    onChange={() => toggleQuestionColumn(question.id)}
                  />
                  <span className="text-sm text-neutral-700 truncate" title={question.label}>
                    {question.label}
                  </span>
                </label>
              ))
            )}
          </div>

          {visibleQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => setVisibleQuestionIds(new Set())}
              className="w-full mt-3 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
            >
              {t('actions.hide_all')}
            </button>
          )}
          {visibleQuestions.length < customQuestions.length && (
            <button
              type="button"
              onClick={() => setVisibleQuestionIds(null)}
              className="w-full mt-2 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
            >
              {t('actions.show_all')}
            </button>
          )}
        </div>,
        document.body
      )}

      {/* Status Dropdown Portal */}
      {statusDropdown && createPortal(
        <div
          ref={statusDropdownRef}
          className="fixed z-[9999] w-[212px] rounded-[10px] border border-[#E9E4D8] bg-[#FFFCF5] shadow-xlarge animate-[fadeIn_100ms_ease-out] overflow-hidden"
          style={{ top: statusDropdown.position.top, left: statusDropdown.position.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search input header */}
          <div className="bg-[#F5F2EB] px-3 py-[5.5px] border-b border-[#E9E4D8]">
            <input
              type="text"
              placeholder="Rechercher une option..."
              value={statusSearch}
              onChange={(e) => setStatusSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-black/60 placeholder:text-black/40 focus:outline-none"
              autoFocus
            />
          </div>
          
          {/* Label */}
          <div className="px-3 pt-2 pb-1">
            <span className="text-xs text-black/60">Sélectionnez ou créez une option</span>
          </div>
          
          {/* Options */}
          <div className="px-3 pb-3 space-y-0">
            {STATUS_OPTIONS
              .filter(option => 
                statusSearch === '' || 
                option.label.toLowerCase().includes(statusSearch.toLowerCase())
              )
              .map((option) => {
                const isSelected = option.value === statusDropdown.currentStatus;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleStatusChange(statusDropdown.guestId, option.value)}
                    disabled={isUpdatingStatus}
                    className={`w-full flex items-center px-3 py-[4px] rounded transition-colors ${
                      isSelected ? 'bg-[#F5F2EB]' : 'hover:bg-[#F5F2EB]/50'
                    } disabled:opacity-50`}
                  >
                    <span className={`inline-flex items-center rounded-full px-[5px] py-[1.26px] text-[11px] font-medium ${option.style}`}>
                      {option.label}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>,
        document.body
      )}

      {/* Companions Dropdown Portal */}
      {companionsDropdown && createPortal(
        <div
          ref={companionsDropdownRef}
          className="fixed z-[9999] min-w-[220px] rounded-xl border border-[#E5DFD1] bg-white p-3 shadow-xlarge animate-[fadeIn_100ms_ease-out]"
          style={{ top: companionsDropdown.position.top, left: companionsDropdown.position.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* +1 Section */}
          {companionsDropdown.plusOneName && (
            <>
              <div className="mb-2 text-[11px] font-medium text-neutral-400 uppercase tracking-wider px-1 flex items-center gap-1">
                <span>💑</span> +1
              </div>
              <div className="mb-3">
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#FFE4E5]/50">
                  <span className="text-sm text-neutral-800 font-medium">{companionsDropdown.plusOneName}</span>
                </div>
              </div>
            </>
          )}
          {/* Children Section */}
          {companionsDropdown.children.length > 0 && (
            <>
              <div className="mb-2 text-[11px] font-medium text-neutral-400 uppercase tracking-wider px-1 flex items-center gap-1">
                <span>👶</span> Enfants ({companionsDropdown.children.length})
              </div>
              <div className="space-y-1">
                {companionsDropdown.children.map((child) => (
                  <div 
                    key={child.id} 
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#F6F2E9]/50 hover:bg-[#F6F2E9]"
                  >
                    <span className="text-sm text-neutral-800 font-medium">{child.name}</span>
                    {child.menuName ? (
                      <span className="inline-flex items-center rounded-full bg-[#FAE19E] px-2.5 py-0.5 text-[10px] font-medium text-[#BA8100]">
                        {child.menuName}
                      </span>
                    ) : (
                      <span className="text-[10px] text-neutral-400 italic">Pas de menu</span>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>,
        document.body
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId !== null &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50 animate-[fadeIn_100ms_ease-out]"
              onClick={() => setDeleteConfirmId(null)}
              aria-hidden="true"
            />
            <div
              ref={deleteDialogRef}
              className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xlarge animate-[fadeIn_100ms_ease-out]"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                  <span className="material-symbols-outlined text-red-500">
                    warning
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-neutral-900">
                  {t('actions.delete')}
                </h3>
              </div>
              <p className="mb-6 text-sm text-neutral-600">
                {t('actions.confirm_delete')}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={isDeleting}
                  className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
                >
                  {t('actions.cancel')}
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  disabled={isDeleting}
                  className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                >
                  {isDeleting ? t('actions.deleting') : t('actions.delete')}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
