'use client';

import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { ChildGuest } from '@/hooks/use-guests';

type GuestCompanionsDropdownProps = {
  position: { top: number; left: number };
  plusOneName: string | null;
  childGuests: ChildGuest[];
  dropdownRef: RefObject<HTMLDivElement | null>;
};

export function GuestCompanionsDropdown({
  position,
  plusOneName,
  childGuests,
  dropdownRef,
}: GuestCompanionsDropdownProps) {
  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] min-w-[220px] rounded-xl border border-[#E5DFD1] bg-white p-3 shadow-xlarge animate-[fadeIn_100ms_ease-out]"
      style={{ top: position.top, left: position.left }}
      onClick={(e) => e.stopPropagation()}
    >
      {plusOneName && (
        <>
          <div className="mb-2 text-[11px] font-medium text-neutral-400 uppercase tracking-wider px-1 flex items-center gap-1">
            <span>💑</span> +1
          </div>
          <div className="mb-3">
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#FFE4E5]/50">
              <span className="text-sm text-neutral-800 font-medium">{plusOneName}</span>
            </div>
          </div>
        </>
      )}
      {childGuests.length > 0 && (
        <>
          <div className="mb-2 text-[11px] font-medium text-neutral-400 uppercase tracking-wider px-1 flex items-center gap-1">
            <span>👶</span> Enfants ({childGuests.length})
          </div>
          <div className="space-y-1">
            {childGuests.map((child) => (
              <div
                key={child.id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#F6F2E9]/50 hover:bg-[#F6F2E9]"
              >
                <span className="text-sm text-neutral-800 font-medium">
                  {child.name}{child.age != null ? ` (${child.age} ans)` : ''}
                </span>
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
  );
}
