'use client';

import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { STATUS_OPTIONS } from './guest-table-cells';

type GuestStatusDropdownProps = {
  guestId: string;
  position: { top: number; left: number };
  currentStatus: string;
  statusSearch: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (guestId: string, newStatus: string) => void;
  isUpdating: boolean;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

export function GuestStatusDropdown({
  guestId,
  position,
  currentStatus,
  statusSearch,
  onSearchChange,
  onStatusChange,
  isUpdating,
  dropdownRef,
}: GuestStatusDropdownProps) {
  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] w-[212px] rounded-[10px] border border-[#E9E4D8] bg-[#FFFCF5] shadow-xlarge animate-[fadeIn_100ms_ease-out] overflow-hidden"
      style={{ top: position.top, left: position.left }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-[#F5F2EB] px-3 py-[5.5px] border-b border-[#E9E4D8]">
        <input
          type="text"
          placeholder="Rechercher une option..."
          value={statusSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-transparent text-xs text-black/60 placeholder:text-black/40 focus:outline-none"
          autoFocus
        />
      </div>

      <div className="px-3 pt-2 pb-1">
        <span className="text-xs text-black/60">Sélectionnez ou créez une option</span>
      </div>

      <div className="px-3 pb-3 space-y-0">
        {STATUS_OPTIONS
          .filter(option =>
            statusSearch === '' ||
            option.label.toLowerCase().includes(statusSearch.toLowerCase())
          )
          .map((option) => {
            const isSelected = option.value === currentStatus;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onStatusChange(guestId, option.value)}
                disabled={isUpdating}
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
  );
}
