'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { Guest } from '@junea/database';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { GuestRowActions } from './guest-row-actions';
import { EditGuestModal } from './edit-guest-modal';

type ExtendedGuest = Guest & {
  selected?: boolean;
  menu?: { id: number; name: string };
  category?: { name: string };
};

type GuestsResponse = {
  data: ExtendedGuest[];
  total: number;
};

export function GuestTable() {
  const t = useTranslations('guests');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [guests, setGuests] = useState<ExtendedGuest[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterPosition, setFilterPosition] = useState({ top: 0, left: 0 });
  const [activeFilters, setActiveFilters] = useState<{ status: string[]; menu: string[] }>({
    status: [],
    menu: []
  });
  const [editingGuest, setEditingGuest] = useState<ExtendedGuest | null>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  const fetchGuests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (sortConfig) {
        params.append('sort', sortConfig.key);
        params.append('order', sortConfig.direction);
      }
      if (searchQuery) {
        params.append('q', searchQuery);
      }
      if (activeFilters.status.length > 0) {
        params.append('status', activeFilters.status.join(','));
      }
      if (activeFilters.menu.length > 0) {
        params.append('menu', activeFilters.menu.join(','));
      }
      
      const response = await fetch(`/api/guests?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch guests');
      const data: GuestsResponse = await response.json();
      setGuests(data.data);
    } catch (error) {
      console.error('Error fetching guests:', error);
    } finally {
      setLoading(false);
    }
  }, [sortConfig, searchQuery, activeFilters]);

  useEffect(() => {
    fetchGuests();
  }, [fetchGuests]);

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
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFilterChange = (type: 'status' | 'menu', value: string) => {
    setActiveFilters(prev => {
      const current = prev[type];
      const next = current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value];
      return { ...prev, [type]: next };
    });
  };

  const activeFilterCount = activeFilters.status.length + activeFilters.menu.length;

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('q', value);
    } else {
      params.delete('q');
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const clearSearch = () => {
    handleSearch('');
  };

  const isAllSelected = guests.length > 0 && guests.every(g => g.selected);

  const toggleAll = () => {
    setGuests(guests.map(g => ({ ...g, selected: !isAllSelected })));
  };

  const toggleSelection = (id: number) => {
    setGuests(guests.map(g => g.id === id ? { ...g, selected: !g.selected } : g));
  };

  const handleSort = (key: string) => {
    setSortConfig(current => {
      if (current?.key === key) {
        return current.direction === 'asc' 
          ? { key, direction: 'desc' } 
          : null;
      }
      return { key, direction: 'asc' };
    });
  };

  const handleDeleteGuest = async (guestId: number) => {
    if (!confirm(t('actions.confirm_delete'))) return;

    try {
      const response = await fetch(`/api/guests/${guestId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchGuests();
      }
    } catch (error) {
      console.error('Error deleting guest:', error);
    }
  };

  const StatusBadge = ({ status }: { status: string }) => {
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
  };

  const MenuBadge = ({ menuName }: { menuName?: string }) => {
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
  };

  const InfoBadge = ({ label }: { label?: string }) => {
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
  };

  const SortIcon = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig?.key !== columnKey) return null;
    return (
      <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
        {sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward'}
      </span>
    );
  };

  return (
    <>
      <div className="rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-5 flex flex-col gap-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F6F2E9] p-2">
          <div className="flex flex-wrap items-center gap-2">
            <button 
              type="button" 
              className="flex h-7 w-7 items-center justify-center rounded-2xl hover:bg-white/80 text-black transition-colors"
              title="Add"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
            </button>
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
            <button 
              type="button" 
              className="flex h-7 w-7 items-center justify-center rounded-2xl hover:bg-white/80 text-black transition-colors"
              title="Sort"
            >
              <span className="material-symbols-outlined text-[16px]">swap_vert</span>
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
                <th className="w-[168px] px-3 py-2 font-normal text-xs text-black/40">
                  <button type="button" className="flex items-center gap-1 select-none" onClick={() => handleSort('name')}>
                    {t('table.name')}
                    <SortIcon columnKey="name" />
                  </button>
                </th>
                <th className="min-w-[88px] max-w-[240px] px-3 py-2 font-normal text-xs text-black/40">
                  <button type="button" className="flex items-center gap-1 select-none" onClick={() => handleSort('attendanceStatus')}>
                    {t('table.attendance')}
                    <SortIcon columnKey="attendanceStatus" />
                  </button>
                </th>
                <th className="min-w-[88px] max-w-[240px] px-3 py-2 font-normal text-xs text-black/40">
                  <button type="button" className="flex items-center gap-1 select-none" onClick={() => handleSort('menu')}>
                    {t('table.menu')}
                    <SortIcon columnKey="menu" />
                  </button>
                </th>
                <th className="min-w-[88px] max-w-[400px] px-3 py-2 font-normal text-xs text-black/40">
                  <button type="button" className="flex items-center gap-1 select-none" onClick={() => handleSort('address')}>
                    {t('table.address')}
                    <SortIcon columnKey="address" />
                  </button>
                </th>
                <th className="w-[168px] px-3 py-2 font-normal text-xs text-black/40">
                  <button type="button" className="flex items-center gap-1 select-none" onClick={() => handleSort('category')}>
                    {t('table.infos')}
                    <SortIcon columnKey="category" />
                  </button>
                </th>
                <th className="min-w-[80px] max-w-[220px] px-3 py-2 font-normal text-xs text-black/40">
                  <button type="button" className="flex items-center gap-1 select-none" onClick={() => handleSort('table')}>
                    {t('table.table')}
                    <SortIcon columnKey="table" />
                  </button>
                </th>
                <th className="w-11 px-2 py-2 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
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
              ) : guests.map((guest) => (
                <tr 
                  key={guest.id} 
                  className={`group h-10 transition-colors ${guest.selected ? 'bg-black/[0.04] rounded-xl' : 'border-b border-black/[0.04] hover:bg-black/[0.04]'}`}
                >
                  <td className="px-2 py-2">
                    <button 
                      type="button"
                      className={`flex h-4 w-4 items-center justify-center rounded ${guest.selected ? 'bg-black' : 'border border-black/20'}`}
                      onClick={() => toggleSelection(guest.id)}
                      aria-label={guest.selected ? `Deselect ${guest.name}` : `Select ${guest.name}`}
                    >
                      {guest.selected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                    </button>
                  </td>
                  <td className="px-3 py-2">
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
                  <td className="px-3 py-2 whitespace-nowrap">
                    <StatusBadge status={guest.attendanceStatus} />
                  </td>
                  <td className="px-3 py-2">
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
                  <td className="px-2 py-1">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <GuestRowActions
                        onEdit={() => setEditingGuest(guest)}
                        onDelete={() => handleDeleteGuest(guest.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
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
                onClick={() => setActiveFilters({ status: [], menu: [] })}
                className="w-full mt-2 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
              >
                {t('actions.clear_filters')}
              </button>
            )}
          </div>
        </div>,
        document.body
      )}

      <EditGuestModal
        isOpen={!!editingGuest}
        guest={editingGuest}
        onClose={() => setEditingGuest(null)}
        onSuccess={fetchGuests}
      />
    </>
  );
}
