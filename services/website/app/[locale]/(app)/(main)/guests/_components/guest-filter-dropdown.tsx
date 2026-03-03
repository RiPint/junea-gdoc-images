'use client';

import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useMenus } from '@/hooks/use-menus';

type GuestFilterDropdownProps = {
  position: { top: number; left: number };
  activeFilters: { status: string[]; menu: string[] };
  onFilterChange: (type: 'status' | 'menu', value: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

export function GuestFilterDropdown({
  position,
  activeFilters,
  onFilterChange,
  onClearAll,
  onClose,
  dropdownRef,
}: GuestFilterDropdownProps) {
  const t = useTranslations('guests');
  const { data: menus = [] } = useMenus();

  const menuOptions = menus.map((menu) => ({
    value: menu.name,
    label: menu.name,
  }));

  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] w-64 rounded-xl border border-[#E5DFD1] bg-white p-4 shadow-xlarge"
      style={{ top: position.top, left: position.left }}
    >
      <div className="mb-4 flex items-center justify-between border-b border-[#E5DFD1] pb-2">
        <h3 className="text-sm font-semibold text-neutral-900">{t('actions.filter')}</h3>
        <button type="button" onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      <div className="space-y-4">
        <FilterSection
          label={t('table.attendance')}
          options={[
            { value: 'rsvp_accepted', label: 'Oui' },
            { value: 'rsvp_declined', label: 'Non' },
            { value: 'created', label: 'En attente' },
          ]}
          selected={activeFilters.status}
          onChange={(value) => onFilterChange('status', value)}
        />

        {menuOptions.length > 0 && (
          <FilterSection
            label={t('table.menu')}
            options={menuOptions}
            selected={activeFilters.menu}
            onChange={(value) => onFilterChange('menu', value)}
          />
        )}

        {(activeFilters.status.length > 0 || activeFilters.menu.length > 0) && (
          <button
            type="button"
            onClick={onClearAll}
            className="w-full mt-2 rounded-lg bg-[#F6F2E9] py-2 text-xs font-medium text-neutral-900 hover:bg-[#E5DFD1] transition-colors"
          >
            {t('actions.clear_filters')}
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}

type FilterSectionProps = {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (value: string) => void;
};

function FilterSection({ label, options, selected, onChange }: FilterSectionProps) {
  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-neutral-500 uppercase tracking-wider">{label}</label>
      <div className="space-y-2">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 group">
            <div className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
              selected.includes(option.value)
                ? 'bg-neutral-900 border-neutral-900'
                : 'border-neutral-300 bg-white group-hover:border-neutral-400'
            }`}>
              {selected.includes(option.value) && (
                <span className="material-symbols-outlined text-[12px] text-white">check</span>
              )}
            </div>
            <input
              type="checkbox"
              className="sr-only"
              checked={selected.includes(option.value)}
              onChange={() => onChange(option.value)}
            />
            <span className="text-sm text-neutral-700">{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
