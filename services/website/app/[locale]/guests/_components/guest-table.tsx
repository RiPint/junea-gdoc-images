'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
} from '@/hooks/use-guests';
import { deleteGuest } from '@actions/guests';

// Helper components moved outside GuestTable to avoid re-creation during render
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    rsvp_accepted: 'bg-[#FAE19E] text-[#BA8100]',
    rsvp_declined: 'bg-[#FFD7D8] text-[#CA390C]',
    created: 'bg-[#CDEDFF] text-[#428FE3]',
  };

  const labels: Record<string, string> = {
    rsvp_accepted: 'Oui',
    rsvp_declined: 'Non',
    created: 'En attente',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium ${styles[status] || styles.created}`}>
      {labels[status] || labels.created}
    </span>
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

function SortIcon({ columnKey, sortConfig }: { columnKey: GuestSortKey; sortConfig: GuestSortConfig }) {
  if (sortConfig?.key !== columnKey) return null;
  return (
    <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
      {sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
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
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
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
        deleteDialogRef.current &&
        !deleteDialogRef.current.contains(target)
      ) {
        setDeleteConfirmId(null);
      }
    }

    if (showFilterModal || deleteConfirmId !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilterModal, deleteConfirmId]);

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

  const isAllSelected = guests.length > 0 && guests.every(g => selectedIds.has(g.id));

  const toggleAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(guests.map(g => g.id)));
    }
  };

  const toggleSelection = (id: number) => {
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

  async function handleDelete(guestId: number) {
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
                    <td className="px-2 py-2"></td>
                  </tr>
                ))
              ) : guests.map((guest) => {
                const isSelected = selectedIds.has(guest.id);
                return (
                <tr
                  key={guest.id}
                  className={`group h-10 transition-colors ${isSelected ? 'bg-black/[0.04] rounded-xl' : 'border-b border-black/[0.04] hover:bg-black/[0.04]'}`}
                  style={{ viewTransitionName: `guest-item-${guest.id}` }}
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
                    <StatusBadge status={guest.attendanceStatus} />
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
