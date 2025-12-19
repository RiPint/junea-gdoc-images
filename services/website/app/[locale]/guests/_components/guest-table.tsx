'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useRef } from 'react';
import type { Guest } from '@junea/database';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

type ExtendedGuest = Guest & {
  selected?: boolean;
  menu?: { name: string };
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
  const [activeFilters, setActiveFilters] = useState<{ status: string[]; menu: string[] }>({
    status: [],
    menu: []
  });
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchGuests = async () => {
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
  };

  useEffect(() => {
    fetchGuests();
  }, [sortConfig, searchQuery, activeFilters]);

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
    // Update URL without refreshing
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
    
    // Normalize string to handle accents and case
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

  const FilterModal = () => {
    if (!showFilterModal) return null;

    return (
      <div className="absolute top-10 left-0 z-50 w-64 rounded-xl border border-[#E5DFD1] bg-white p-4 shadow-xlarge">
        <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD1] pb-2">
          <h3 className="text-sm font-semibold text-neutral-900">{t('actions.filter')}</h3>
          <button onClick={() => setShowFilterModal(false)} className="text-neutral-400 hover:text-neutral-600">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Status Filter */}
          <div>
            <label className="mb-2 block text-xs font-medium text-neutral-500 uppercase tracking-wider">{t('table.attendance')}</label>
            <div className="space-y-2">
              {[
                { value: 'rsvp_accepted', label: 'Oui' },
                { value: 'rsvp_declined', label: 'Non' },
                { value: 'created', label: 'En attente' }
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-2 cursor-pointer group">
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
                    className="hidden"
                    checked={activeFilters.status.includes(option.value)}
                    onChange={() => handleFilterChange('status', option.value)}
                  />
                  <span className="text-sm text-neutral-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Menu Filter */}
          <div>
            <label className="mb-2 block text-xs font-medium text-neutral-500 uppercase tracking-wider">{t('table.menu')}</label>
            <div className="space-y-2">
              {['Viande', 'Poisson', 'Végétarien', 'Vegan'].map((menu) => (
                <label key={menu} className="flex items-center gap-2 cursor-pointer group">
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
                    className="hidden"
                    checked={activeFilters.menu.includes(menu)}
                    onChange={() => handleFilterChange('menu', menu)}
                  />
                  <span className="text-sm text-neutral-700">{menu}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Clear Filters */}
          {(activeFilters.status.length > 0 || activeFilters.menu.length > 0) && (
            <button 
              onClick={() => setActiveFilters({ status: [], menu: [] })}
              className="w-full mt-2 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
            >
              {t('actions.clear_filters')}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 border-b border-[#E5DFD1] bg-[#F6F2E9]">
        <div className="flex items-center gap-2 relative">
           <button className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-50 hover:bg-white text-neutral-900">
             <span className="material-symbols-outlined text-[16px]">add</span>
           </button>
           <button 
             className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors relative ${showFilterModal || activeFilterCount > 0 ? 'bg-neutral-900 text-white' : 'bg-cream-50 hover:bg-white text-neutral-900'}`}
             onClick={() => setShowFilterModal(!showFilterModal)}
           >
             <span className="material-symbols-outlined text-[16px]">filter_list</span>
             {activeFilterCount > 0 && !showFilterModal && (
               <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#CA390C] border border-white" />
             )}
           </button>
           <FilterModal />
        </div>
        
        <div className="relative">
          <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-neutral-400">search</span>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={t('actions.search')} 
            className="h-7 rounded-2xl border border-[#E5DFD1] bg-white pl-8 pr-7 text-sm placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-300 w-[160px] transition-all focus:w-[200px]"
          />
          {searchQuery && (
            <button 
              onClick={clearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm table-fixed">
          <thead className="bg-cream-50 text-neutral-400">
            <tr>
              <th className="w-10 px-4 py-3 font-normal">
                <div 
                  className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border ${isAllSelected ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-300 bg-white'}`}
                  onClick={toggleAll}
                >
                  {isAllSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                </div>
              </th>
              <th className="w-[30%] px-4 py-3 font-normal cursor-pointer select-none" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">
                  {t('table.name')}
                  <SortIcon columnKey="name" />
                </div>
              </th>
              <th className="w-[15%] px-4 py-3 font-normal cursor-pointer select-none" onClick={() => handleSort('attendanceStatus')}>
                <div className="flex items-center gap-1">
                  {t('table.attendance')}
                  <SortIcon columnKey="attendanceStatus" />
                </div>
              </th>
              <th className="w-[15%] px-4 py-3 font-normal cursor-pointer select-none" onClick={() => handleSort('menu')}>
                <div className="flex items-center gap-1">
                  {t('table.menu')}
                  <SortIcon columnKey="menu" />
                </div>
              </th>
              <th className="w-[20%] px-4 py-3 font-normal cursor-pointer select-none" onClick={() => handleSort('address')}>
                <div className="flex items-center gap-1">
                  {t('table.address')}
                  <SortIcon columnKey="address" />
                </div>
              </th>
              <th className="w-[20%] px-4 py-3 font-normal cursor-pointer select-none" onClick={() => handleSort('category')}>
                <div className="flex items-center gap-1">
                  {t('table.infos')}
                  <SortIcon columnKey="category" />
                </div>
              </th>
              <th className="w-[10%] px-4 py-3 font-normal cursor-pointer select-none" onClick={() => handleSort('table')}>
                <div className="flex items-center gap-1">
                  {t('table.table')}
                  <SortIcon columnKey="table" />
                </div>
              </th>
              <th className="w-10 px-4 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5DFD1]">
            {loading ? (
              // Skeleton loading state
              Array.from({ length: 10 }).map((_, index) => (
                <tr key={index} className="bg-[#FFFCF5] border-b border-[#E5DFD1] h-[54px]">
                   <td className="px-4 py-3">
                     <div className="h-4 w-4 rounded border border-[#E5DFD1] bg-[#E5DFD1] animate-pulse" />
                   </td>
                   <td className="px-4 py-3">
                     <div className="flex items-center gap-3">
                       <div className="h-6 w-6 rounded-full bg-[#E5DFD1] animate-pulse" />
                       <div className="h-4 w-24 rounded bg-[#E5DFD1] animate-pulse" />
                     </div>
                   </td>
                   <td className="px-4 py-3">
                     <div className="h-5 w-20 rounded-full bg-[#E5DFD1] animate-pulse" />
                   </td>
                   <td className="px-4 py-3">
                     <div className="h-5 w-16 rounded-full bg-[#E5DFD1] animate-pulse" />
                   </td>
                   <td className="px-4 py-3">
                     <div className="h-4 w-32 rounded bg-[#E5DFD1] animate-pulse" />
                   </td>
                   <td className="px-4 py-3">
                     <div className="h-5 w-24 rounded-full bg-[#E5DFD1] animate-pulse" />
                   </td>
                   <td className="px-4 py-3">
                     <div className="h-5 w-12 rounded-full bg-[#E5DFD1] animate-pulse" />
                   </td>
                </tr>
              ))
            ) : guests.map((guest) => (
              <tr 
                key={guest.id} 
                className={`group ${guest.selected ? 'bg-[#F6F2E9]' : 'bg-[#FFFCF5] hover:bg-[#F6F2E9]'} transition-colors h-[54px]`}
              >
                <td className="px-4 py-3">
                  <div 
                    className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border ${guest.selected ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-300 bg-white'}`}
                    onClick={() => toggleSelection(guest.id)}
                  >
                    {guest.selected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                     {/* Avatar placeholder */}
                    <div className="h-6 w-6 rounded-full bg-neutral-200 flex items-center justify-center text-[10px] font-medium text-neutral-600">
                      {(guest.name || '?').charAt(0)}
                    </div>
                    <span className="font-medium text-neutral-900 truncate">{guest.name || t('table.unknown_guest')}</span>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <StatusBadge status={guest.attendanceStatus} />
                </td>
                <td className="px-4 py-3">
                  <MenuBadge menuName={guest.menu?.name} />
                </td>
                <td className="px-4 py-3 text-neutral-600 truncate">
                  {guest.address || '-'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <InfoBadge label={guest.category?.name} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  {guest.table && (
                     <span className="whitespace-nowrap inline-flex items-center rounded-full bg-[#F6F2E9] border border-[#E5DFD1] px-3 py-0.5 text-[11px] font-medium text-neutral-600">
                       {guest.table}
                     </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button className="text-neutral-400 hover:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined">more_horiz</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
