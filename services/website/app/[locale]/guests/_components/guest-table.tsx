'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

type Guest = {
  id: string;
  name: string;
  avatar: string;
  status: 'confirmed' | 'declined' | 'pending';
  menu?: 'vegan' | 'meat' | 'fish';
  address: string;
  infos: string[];
  table?: string;
  selected?: boolean;
};

const MOCK_GUESTS: Guest[] = [
  {
    id: '1',
    name: 'Natali Craig',
    avatar: 'https://i.pravatar.cc/150?u=1',
    status: 'confirmed',
    address: 'Meadow Lane Oakland',
    infos: ['Brunch', 'Logement'],
    table: 'Table 1',
  },
  {
    id: '2',
    name: 'Kate Morrison',
    avatar: 'https://i.pravatar.cc/150?u=2',
    status: 'declined',
    menu: 'meat',
    address: 'Larry San Francisco',
    infos: ['Brunch'],
  },
  {
    id: '3',
    name: 'Drew Cano',
    avatar: 'https://i.pravatar.cc/150?u=3',
    status: 'confirmed',
    address: 'Bagwell Avenue Ocala',
    infos: ['Allergie'],
  },
  {
    id: '4',
    name: 'Orlando Diggs',
    avatar: 'https://i.pravatar.cc/150?u=4',
    status: 'confirmed',
    address: 'Washburn Baton Rouge',
    infos: ['Brunch', 'Logement'],
    selected: true,
  },
  {
    id: '5',
    name: 'Andi Lane',
    avatar: 'https://i.pravatar.cc/150?u=5',
    status: 'confirmed',
    menu: 'vegan',
    address: 'Nest Lane Olivette',
    infos: ['Logement'],
  },
  {
    id: '6',
    name: 'Natali Craig',
    avatar: 'https://i.pravatar.cc/150?u=6',
    status: 'pending',
    menu: 'fish',
    address: 'Meadow Lane Oakland',
    infos: [],
  },
  {
    id: '7',
    name: 'Kate Morrison',
    avatar: 'https://i.pravatar.cc/150?u=7',
    status: 'confirmed',
    address: 'Larry San Francisco',
    infos: [],
  },
  {
    id: '8',
    name: 'Drew Cano',
    avatar: 'https://i.pravatar.cc/150?u=8',
    status: 'confirmed',
    address: 'Bagwell Avenue Ocala',
    infos: [],
  },
  {
    id: '9',
    name: 'Orlando Diggs',
    avatar: 'https://i.pravatar.cc/150?u=9',
    status: 'confirmed',
    address: 'Washburn Baton Rouge',
    infos: [],
  },
];

export function GuestTable() {
  const t = useTranslations('guests');
  const [guests, setGuests] = useState(MOCK_GUESTS);

  const toggleSelection = (id: string) => {
    setGuests(guests.map(g => g.id === id ? { ...g, selected: !g.selected } : g));
  };

  const StatusBadge = ({ status }: { status: Guest['status'] }) => {
    const styles = {
      confirmed: 'bg-[#FAE19E] text-[#BA8100]',
      declined: 'bg-[#FFD7D8] text-[#CA390C]',
      pending: 'bg-[#CDEDFF] text-[#428FE3]',
    };
    
    const labels = {
      confirmed: 'Oui',
      declined: 'Non',
      pending: 'En attente',
    };

    return (
      <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const MenuBadge = ({ menu }: { menu: Guest['menu'] }) => {
    if (!menu) return null;
    
    const styles = {
      vegan: 'bg-[#FAE19E] text-[#BA8100]',
      meat: 'bg-[#FFD7D8] text-[#FF450D]',
      fish: 'bg-[#CDEDFF] text-[#428FE3]',
    };

    const labels = {
      vegan: 'Végétarien',
      meat: 'Viande',
      fish: 'Poisson',
    };

    return (
      <span className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-medium ${styles[menu]}`}>
        {labels[menu]}
      </span>
    );
  };

  const InfoBadge = ({ label }: { label: string }) => {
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

  return (
    <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 border-b border-[#E5DFD1] bg-[#F6F2E9]">
        <div className="flex items-center gap-2">
           <button className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-50 hover:bg-white text-neutral-900">
             <span className="material-symbols-outlined text-[16px]">add</span>
           </button>
           <button className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-50 hover:bg-white text-neutral-900">
             <span className="material-symbols-outlined text-[16px]">filter_list</span>
           </button>
           <button className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-50 hover:bg-white text-neutral-900">
             <span className="material-symbols-outlined text-[16px]">swap_vert</span>
           </button>
        </div>
        
        <div className="relative">
          <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-neutral-400">search</span>
          <input 
            type="text" 
            placeholder={t('actions.search')} 
            className="h-7 rounded-2xl border border-[#E5DFD1] bg-white pl-8 pr-3 text-sm placeholder-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-300 w-[160px]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-50 text-neutral-400">
            <tr>
              <th className="w-10 px-4 py-3 font-normal">
                <div className="h-4 w-4 rounded border border-neutral-300" />
              </th>
              <th className="px-4 py-3 font-normal">{t('table.name')}</th>
              <th className="px-4 py-3 font-normal">{t('table.attendance')}</th>
              <th className="px-4 py-3 font-normal">{t('table.menu')}</th>
              <th className="px-4 py-3 font-normal">{t('table.address')}</th>
              <th className="px-4 py-3 font-normal">{t('table.infos')}</th>
              <th className="px-4 py-3 font-normal">{t('table.table')}</th>
              <th className="w-10 px-4 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5DFD1]">
            {guests.map((guest) => (
              <tr 
                key={guest.id} 
                className={`group ${guest.selected ? 'bg-[#F6F2E9]' : 'bg-[#FFFCF5] hover:bg-[#F6F2E9]'} transition-colors`}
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
                    <img src={guest.avatar} alt={guest.name} className="h-6 w-6 rounded-full object-cover" />
                    <span className="font-medium text-neutral-900">{guest.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={guest.status} />
                </td>
                <td className="px-4 py-3">
                  <MenuBadge menu={guest.menu} />
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {guest.address}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {guest.infos.map(info => (
                      <InfoBadge key={info} label={info} />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {guest.table && (
                     <span className="inline-flex items-center rounded-full bg-[#F6F2E9] border border-[#E5DFD1] px-3 py-0.5 text-[11px] font-medium text-neutral-600">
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

